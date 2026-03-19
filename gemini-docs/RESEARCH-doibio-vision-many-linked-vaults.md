# VISION: Many Linked Vaults                                                    
                                                                                
## Overview                                                                     
                                                                                
Rather than maintaining a single monolithic vault, we envision an ecosystem of i
nterconnected vaults, each serving a specific purpose while maintaining rich bid
irectional links between them. This creates a distributed knowledge graph across
 your filesystem.                                                               
                                                                                
## The Multi-Vault Architecture                                                 
                                                                                
### Current Implementation: Google Scholar Example                              
                                                                                
```                                                                             
vault/                                  # Main CRM vault (event-sourced)        
  ├── scholars/                         # Scholar profiles                      
  │   └── john-smith.md                # Links to → scholarmd vault             
  │                                                                             
  ├── publications/                     # Publication records                   
  │   └── esm3-paper.md                # Links to → scholar vault (raw data)    
  │                                                                             
  └── _indexes/                         # Generated cross-vault indexes         
                                                                                
~/data/vaults/scholarmd/                # Processed scholar markdown            
  ├── authors/                                                                  
  │   └── john-smith.md                # Links back ← to CRM vault              
  │                                    # Links to → scholar vault (raw)         
  └── papers/                                                                   
      └── esm3-detailed.md             # Rich analysis & annotations            
                                                                                
~/data/vaults/scholar/                  # Raw downloaded data                   
  ├── json/                            # Original API responses                 
  │   └── 2024-10-31-gs-batch.json                                              
  ├── pdfs/                            # Downloaded papers                      
  │   └── esm3-paper.pdf                                                        
  └── metadata/                        # Preserved metadata                     
      └── download-manifest.yaml       # URLs, timestamps, checksums            
```                                                                             
                                                                                
## Link Types and Patterns                                                      
                                                                                
### 1. Cross-Vault References                                                   
                                                                                
```markdown                                                                     
# In vault/scholars/john-smith.md                                               
[[~/data/vaults/scholarmd/authors/john-smith|Full Profile]]                     
Raw Data: [[~/data/vaults/scholar/json/john-smith-2024.json]]                   
Source: https://scholar.google.com/citations?user=ABC123                        
```                                                                             
                                                                                
### 2. Bidirectional Linking                                                    
                                                                                
```markdown                                                                     
# In ~/data/vaults/scholarmd/authors/john-smith.md                              
CRM Entry: [[../../doibio/vault/scholars/john-smith]]                           
Raw Source: [[../scholar/json/john-smith-2024.json]]                            
```                                                                             
                                                                                
### 3. URL Preservation                                                         
                                                                                
Every downloaded item maintains its origin URL, creating a traceable path from l
ocal cache back to the original source.                                         
                                                                                
## Benefits of Multi-Vault Architecture                                         
                                                                                
### 1. Separation of Concerns                                                   
- **vault/** - Business logic, relationships, workflows                         
- **scholarmd/** - Human-readable, annotated content                            
- **scholar/** - Pristine raw data preservation                                 
                                                                                
### 2. Version Control Strategy                                                 
- Different git repos for different vaults                                      
- Raw data vault can use git-lfs for large files                                
- Business vault stays lean with just markdown                                  
                                                                                
### 3. Selective Sharing                                                        
- Share your scholarmd vault publicly                                           
- Keep business CRM vault private                                               
- Archive raw data vault to cold storage                                        
                                                                                
### 4. Performance Optimization                                                 
- Obsidian only opens relevant vaults                                           
- Search indexes can be vault-specific                                          
- Backups can have different strategies per vault                               
                                                                                
## Extended Vault Ecosystem                                                     
                                                                                
### Research Vaults                                                             
```                                                                             
~/data/vaults/                                                                  
  ├── arxiv/          # ArXiv papers                                            
  ├── pubmed/         # Medical research                                        
  ├── patents/        # USPTO patents                                           
  ├── github/         # Code repositories                                       
  └── news/           # News articles                                           
```                                                                             
                                                                                
### Project Vaults                                                              
```                                                                             
~/projects/                                                                     
  ├── project-alpha/vault/    # Links to research vaults                        
  ├── project-beta/vault/     # Links to patent vaults                          
  └── shared/vault/           # Team-shared knowledge                           
```                                                                             
                                                                                
### Personal Knowledge Management                                               
```                                                                             
~/personal/                                                                     
  ├── notes/          # Daily notes linking everywhere                          
  ├── bookmarks/      # Web bookmarks with cached content                       
  └── references/     # Bibliography linking to all research                    
```                                                                             
                                                                                
## Implementation Patterns                                                      
                                                                                
### 1. Vault Discovery                                                          
```yaml                                                                         
# ~/.vaultrc.yaml                                                               
vaults:                                                                         
  - name: main                                                                  
    path: ~/data/dev/doibio/vault                                               
    type: crm                                                                   
                                                                                
  - name: scholarmd                                                             
    path: ~/data/vaults/scholarmd                                               
    type: knowledge                                                             
                                                                                
  - name: scholar-raw                                                           
    path: ~/data/vaults/scholar                                                 
    type: archive                                                               
```                                                                             
                                                                                
### 2. Cross-Vault Indexing                                                     
```typescript                                                                   
// Build unified index across vaults                                            
async function indexAllVaults() {                                               
  const vaults = await loadVaultConfig();                                       
  const index = new UnifiedIndex();                                             
                                                                                
  for (const vault of vaults) {                                                 
    await index.addVault(vault);                                                
  }                                                                             
                                                                                
  // Generate cross-references                                                  
  await index.buildLinkGraph();                                                 
  await index.detectDuplicates();                                               
  await index.suggestConnections();                                             
}                                                                               
```                                                                             
                                                                                
### 3. Link Resolution                                                          
```typescript                                                                   
// Resolve links across vault boundaries                                        
function resolveLink(link: string, currentVault: string): string {              
  if (link.startsWith('~/')) {                                                  
    return path.resolve(os.homedir(), link);                                    
  }                                                                             
  if (link.startsWith('../')) {                                                 
    return path.resolve(currentVault, link);                                    
  }                                                                             
  // Vault-relative link                                                        
  return path.resolve(currentVault, link);                                      
}                                                                               
```                                                                             
                                                                                
## Future Capabilities                                                          
                                                                                
### 1. Federated Search                                                         
Search across all your vaults simultaneously, with results showing vault context
.                                                                               
                                                                                
### 2. Automatic Link Maintenance                                               
When files move between vaults, links automatically update across all vaults.   
                                                                                
### 3. Vault Synchronization                                                    
Selective sync between local vaults and remote repositories (GitHub, Dropbox, et
c.)                                                                             
                                                                                
### 4. Cross-Vault Workflows                                                    
- Create CRM opportunity → triggers research vault search                       
- New paper in scholar vault → creates task in CRM vault                        
- Patent filing → links to all related research vaults                          
                                                                                
### 5. Distributed Teams                                                        
- Each team member maintains their own vault ecosystem                          
- Shared vaults for collaboration                                               
- Automatic conflict resolution for cross-vault links                           
                                                                                
## Privacy and Security                                                         
                                                                                
### Vault Permissions                                                           
```yaml                                                                         
vault_permissions:                                                              
  main:                                                                         
    access: private                                                             
    encryption: true                                                            
                                                                                
  scholarmd:                                                                    
    access: public-read                                                         
    license: CC-BY-4.0                                                          
                                                                                
  scholar-raw:                                                                  
    access: private                                                             
    retention: 90-days                                                          
```                                                                             
                                                                                
### Link Sanitization                                                           
When sharing vaults, automatically sanitize links to private vaults:            
- Convert to placeholder links                                                  
- Maintain link structure without exposing paths                                
- Provide mapping file for authorized users                                     
                                                                                
## Getting Started                                                              
                                                                                
1. **Create your vault structure**                                              
   ```bash                                                                      
   mkdir -p ~/data/vaults/{scholarmd,scholar,arxiv,patents}                     
   ```                                                                          
                                                                                
2. **Initialize git repos**                                                     
   ```bash                                                                      
   cd ~/data/vaults/scholarmd && git init                                       
   cd ~/data/vaults/scholar && git init                                         
   ```                                                                          
                                                                                
3. **Configure cross-vault links in Obsidian**                                  
   - Add each vault as a separate Obsidian vault                                
   - Use Advanced URI plugin for cross-vault navigation                         
                                                                                
4. **Set up automated linking**                                                 
   ```bash                                                                      
   npm run link-vaults                                                          
   ```                                                                          
                                                                                
## Philosophy                                                                   
                                                                                
The multi-vault approach mirrors how knowledge actually exists:                 
- Raw data lives in archives                                                    
- Processed knowledge lives in structured databases                             
- Human insights live in narrative documents                                    
- Everything is connected but not everything is mixed together                  
                                                                                
This isn't just file organization—it's building a personal knowledge infrastruct
ure that scales with your learning and grows with your projects.