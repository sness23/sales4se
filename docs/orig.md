sales4ce

in this repo
we are building
a framework 
and a platform 

the platform is a communication system
you send messages
you listen for messages

the framework is a latency testing framework

lets first build this in react with websockets

i have two browsers running on two different monitors
on two different user profiles on two different remote ports

 9391  google-chrome --remote-debugging-port=9222 --user-data-dir=/home/sness/chrome/9222
 9392  google-chrome --remote-debugging-port=9223 --user-data-dir=/home/sness/chrome/9223

i want to have a really simple app like slack or discord

it should have one channel for now

you should be able to send messages

and receive messages

the end-to-end latency of all messages will be calculated and displayed below the message
in microseconds

it should log all the data to disk as well 

this is like a science experiment to design the fastest realtime system and we will test a whole bunch of different backends

