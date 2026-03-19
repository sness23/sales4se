/**
 * Send command - Automatically sends messages to the WebSocket server
 */

import {Args, Command, Flags} from '@oclif/core'
import {WebSocket} from 'ws'
import {v4 as uuidv4} from 'uuid'

import {calculateLatencyUs, getTimestamp} from '../utils/timestamp.js'
import type {ChatMessage, EchoMessage, Message} from '../types/message.js'

export default class Send extends Command {
  static args = {}

  static description = 'Send messages to the #general channel'

  static examples = [
    '<%= config.bin %> <%= command.id %>',
    '<%= config.bin %> <%= command.id %> -c 10 -i 1000',
    '<%= config.bin %> <%= command.id %> -m "Hello from CLI!" -c 5',
  ]

  static flags = {
    count: Flags.integer({char: 'c', default: 1, description: 'Number of messages to send'}),
    interval: Flags.integer({char: 'i', default: 1000, description: 'Interval between messages in ms'}),
    message: Flags.string({char: 'm', default: 'CLI message', description: 'Message content to send'}),
    url: Flags.string({char: 'u', default: 'ws://localhost:10000', description: 'WebSocket server URL'}),
  }

  public async run(): Promise<void> {
    const {flags} = await this.parse(Send)

    this.log(`🚀 Connecting to ${flags.url}...`)

    const ws = new WebSocket(flags.url)
    let clientId: string | null = null
    let latestRtlUs: number | null = null
    const pendingEchos = new Map<string, string>()
    let rtlInterval: NodeJS.Timeout | null = null

    // Send echo message for RTL measurement
    const sendEcho = () => {
      if (!clientId || ws.readyState !== WebSocket.OPEN) return

      const timestamp = getTimestamp()
      const echoMessage: EchoMessage = {
        id: uuidv4(),
        type: 'echo',
        clientId,
        timestamp,
        originalTimestamp: timestamp,
      }

      pendingEchos.set(echoMessage.id, timestamp)
      ws.send(JSON.stringify(echoMessage))
    }

    ws.on('open', () => {
      this.log('✅ Connected to server')
    })

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString()) as Message

        if (message.type === 'assigned') {
          clientId = message.clientId
          this.log(`📝 Assigned client ID: ${clientId}`)

          // Start RTL measurement interval (every 5 seconds)
          rtlInterval = setInterval(sendEcho, 5000)
          // Send first echo immediately
          sendEcho()

          // Start sending messages
          this.sendMessages(ws, clientId, flags.message, flags.count, flags.interval, () => latestRtlUs)
            .then((sent) => {
              this.log(`✨ Finished sending ${sent} messages`)
              if (rtlInterval) clearInterval(rtlInterval)
              ws.close()
            })
            .catch((error) => {
              this.error(`Error sending messages: ${error}`)
            })
        } else if (message.type === 'echo') {
          const echoMessage = message as EchoMessage
          const originalTimestamp = pendingEchos.get(echoMessage.id)
          if (originalTimestamp) {
            const receivedAt = getTimestamp()
            latestRtlUs = calculateLatencyUs(originalTimestamp, receivedAt)
            this.log(`📡 RTL measured: ${(latestRtlUs / 1000).toFixed(2)}ms`)
            pendingEchos.delete(echoMessage.id)
          }
        }
      } catch (error) {
        this.error(`Error parsing message: ${error}`)
      }
    })

    ws.on('error', (error) => {
      this.error(`WebSocket error: ${error}`)
    })

    ws.on('close', () => {
      if (rtlInterval) clearInterval(rtlInterval)
      this.log('👋 Disconnected from server')
      process.exit(0)
    })
  }

  private async sendMessages(
    ws: WebSocket,
    clientId: string,
    content: string,
    count: number,
    interval: number,
    getRtl: () => number | null,
  ): Promise<number> {
    let sent = 0

    const sendNext = (): Promise<number> => {
      return new Promise((resolve) => {
        if (sent >= count) {
          resolve(sent)
          return
        }

        const timestamp = getTimestamp()
        const rtl = getRtl()
        const message: ChatMessage = {
          content: `${content} #${sent + 1}`,
          clientId,
          id: uuidv4(),
          senderRtlUs: rtl || undefined,
          timestamp,
          type: 'chat',
        }

        ws.send(JSON.stringify(message))
        sent++
        this.log(`📨 Sent message ${sent}/${count}: "${message.content}"`)

        if (sent < count) {
          setTimeout(() => {
            sendNext().then(resolve)
          }, interval)
        } else {
          resolve(sent)
        }
      })
    }

    return sendNext()
  }
}
