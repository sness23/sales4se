# DESIGN: Git-Backed Vault                                                      
                                                                                
Making the vault a git submodule with automatic version control for all CRM chan
ges.                                                                            
                                                                                
---                                                                             
                                                                                
## Architecture Decision                                                        
                                                                                
**The vault directory is a git submodule pointing to a separate repository.**   
                                                                                
This means:                                                                     
- Every CRM change is versioned                                                 
- Full audit trail of all data modifications                                    
- Automatic backup to remote repository                                         
- Can revert changes, see history, blame lines                                  
- Multiple users can collaborate (with merge conflict resolution)               
- Git is the single source of truth for CRM data                                
                                                                                
---                                                                             
                                                                                
## Git Workflow                                                                 
                                                                                
### After Every Entity Creation/Modification:                                   
                                                                                
```bash                                                                         
# User runs: fscrm new account "Acme Corp"                                      
# System does:                                                                  
1. Create/update the markdown file                                              
2. cd vault/                                                                    
3. git add <file>                                                               
4. git commit -m "Create account: Acme Corp"                                    
5. git push origin main                                                         
```                                                                             
                                                                                
### Commit Message Format:                                                      
                                                                                
```                                                                             
Create <entity-type>: <name>                                                    
Update <entity-type>: <name>                                                    
Delete <entity-type>: <name>                                                    
```                                                                             
                                                                                
Examples:                                                                       
- `Create account: Acme Corporation`                                            
- `Update contact: Jane Doe`                                                    
- `Create opportunity: Q1 2025 Enterprise Deal`                                 
                                                                                
---                                                                             
                                                                                
## Implementation Strategy                                                      
                                                                                
### 1. Git Helper Functions                                                     
                                                                                
Add to `src/index.ts`:                                                          
                                                                                
```typescript                                                                   
function gitCommitAndPush(file: string, action: string, entityType: string, name
: string): void {                                                               
  const relPath = path.relative(VAULT, file)                                    
  const message = `${action} ${entityType}: ${name}`                            
                                                                                
  try {                                                                         
    // Add the file                                                             
    execSync('git add .', { cwd: VAULT, stdio: 'pipe' })                        
                                                                                
    // Commit with message                                                      
    execSync(`git commit -m "${message}"`, { cwd: VAULT, stdio: 'pipe' })       
                                                                                
    // Push to remote                                                           
    execSync('git push origin main', { cwd: VAULT, stdio: 'pipe' })             
                                                                                
    console.log(`✓ Committed: ${message}`)                                      
  } catch (error: any) {                                                        
    // If nothing to commit, that's okay                                        
    if (error.message.includes('nothing to commit')) {                          
      return                                                                    
    }                                                                           
                                                                                
    // If push fails, warn but don't fail the operation                         
    if (error.message.includes('push')) {                                       
      console.warn('⚠ Warning: Failed to push to remote. Changes committed local
ly.')                                                                           
      return                                                                    
    }                                                                           
                                                                                
    // Other git errors                                                         
    console.error('Git error:', error.message)                                  
    throw error                                                                 
  }                                                                             
}                                                                               
```                                                                             
                                                                                
### 2. Update Entity Creation                                                   
                                                                                
After writing a file, commit it:                                                
                                                                                
```typescript                                                                   
const file = writeMarkdown(dir, `${slug}.md`, front, body)                      
console.log("Created", path.relative(ROOT, file))                               
                                                                                
// Git commit and push                                                          
gitCommitAndPush(file, "Create", kind[0].toUpperCase() + kind.slice(1), name)   
```                                                                             
                                                                                
### 3. Pre-flight Checks                                                        
                                                                                
Before running commands, check git status:                                      
                                                                                
```typescript                                                                   
function ensureVaultIsGitRepo(): void {                                         
  try {                                                                         
    execSync('git rev-parse --git-dir', { cwd: VAULT, stdio: 'pipe' })          
  } catch {                                                                     
    console.error('Error: vault/ is not a git repository')                      
    console.error('Initialize git: cd vault && git init && git remote add origin
 <url>')                                                                        
    process.exit(1)                                                             
  }                                                                             
}                                                                               
```                                                                             
                                                                                
### 4. Optional: Batch Mode                                                     
                                                                                
Add a `--no-push` flag for creating multiple records:                           
                                                                                
```bash                                                                         
fscrm new account "Acme" --no-push                                              
fscrm new account "TechCorp" --no-push                                          
fscrm new account "DataCo" --no-push                                            
git push  # Manual push after batch                                             
```                                                                             
                                                                                
---                                                                             
                                                                                
## Error Handling                                                               
                                                                                
### Scenarios to Handle:                                                        
                                                                                
1. **No remote configured**                                                     
   - Warn user, commit locally only                                             
   - Suggest: `git remote add origin <url>`                                     
                                                                                
2. **Network failure**                                                          
   - Commit succeeds, push fails                                                
   - Warn: "Changes committed locally but not pushed"                           
   - User can manually push later                                               
                                                                                
3. **Merge conflicts**                                                          
   - If push fails due to diverged branches                                     
   - Error: "Remote has changes. Pull first: cd vault && git pull"              
                                                                                
4. **Validation hook failure**                                                  
   - Commit is blocked by pre-commit hook                                       
   - Error message shows validation failures                                    
   - File is still created but not committed                                    
                                                                                
5. **Nothing to commit**                                                        
   - Silent success (file unchanged)                                            
                                                                                
---                                                                             
                                                                                
## Benefits                                                                     
                                                                                
### Audit Trail                                                                 
```bash                                                                         
cd vault                                                                        
git log --oneline                                                               
# cda4f3a Create opportunity: Q1 2025 Deal                                      
# b2e8c91 Update contact: Jane Doe                                              
# a1d7e90 Create account: Acme Corporation                                      
```                                                                             
                                                                                
### See Changes                                                                 
```bash                                                                         
git show cda4f3a                                                                
# Shows exact diff of what was added/changed                                    
```                                                                             
                                                                                
### Revert Mistakes                                                             
```bash                                                                         
git revert cda4f3a  # Undo that opportunity                                     
```                                                                             
                                                                                
### Collaboration                                                               
Multiple users can work on the same vault:                                      
```bash                                                                         
# User A creates account                                                        
fscrm new account "Acme"  # Auto-pushes                                         
                                                                                
# User B pulls changes                                                          
cd vault && git pull                                                            
                                                                                
# User B creates contact                                                        
fscrm new contact --account acme "Jane Doe"  # Auto-pushes                      
```                                                                             
                                                                                
### Blame & History                                                             
```bash                                                                         
git log vault/accounts/acme-corporation.md                                      
git blame vault/accounts/acme-corporation.md                                    
```                                                                             
                                                                                
---                                                                             
                                                                                
## Security Considerations                                                      
                                                                                
### Sensitive Data                                                              
- Vault contains customer data (emails, phone numbers, notes)                   
- Use **private** git repository                                                
- Consider: GitHub private repo, GitLab, self-hosted Git                        
                                                                                
### Credentials in Git                                                          
- Never commit `.env` files with passwords                                      
- Vault hooks already validate before commit                                    
- Add `.gitignore` for sensitive local files                                    
                                                                                
### Access Control                                                              
- Limit who has push access to vault repository                                 
- Use branch protection rules for main branch                                   
- Require code review for sensitive changes (optional)                          
                                                                                
---                                                                             
                                                                                
## Vault Repository Setup                                                       
                                                                                
### Initial Setup (for new vault):                                              
                                                                                
```bash                                                                         
cd vault                                                                        
git init                                                                        
git add .                                                                       
git commit -m "Initial CRM vault structure"                                     
git remote add origin git@github.com:yourorg/crm-vault.git                      
git push -u origin main                                                         
```                                                                             
                                                                                
### As Git Submodule:                                                           
                                                                                
In the main repository:                                                         
                                                                                
```bash                                                                         
cd /path/to/sales                                                               
git submodule add git@github.com:yourorg/crm-vault.git vault                    
git commit -m "Add vault as submodule"                                          
git push                                                                        
```                                                                             
                                                                                
Cloning the main repo with submodule:                                           
                                                                                
```bash                                                                         
git clone git@github.com:yourorg/sales.git                                      
cd sales                                                                        
git submodule init                                                              
git submodule update                                                            
npm install                                                                     
npm run build                                                                   
```                                                                             
                                                                                
---                                                                             
                                                                                
## CLI Flags                                                                    
                                                                                
Add these options to control git behavior:                                      
                                                                                
```typescript                                                                   
.option('--no-commit', 'Create file but do not commit')                         
.option('--no-push', 'Commit but do not push to remote')                        
```                                                                             
                                                                                
Examples:                                                                       
```bash                                                                         
# Normal: create, commit, and push                                              
fscrm new account "Acme"                                                        
                                                                                
# Create and commit, but don't push yet                                         
fscrm new account "Acme" --no-push                                              
                                                                                
# Create file only, no git operations                                           
fscrm new account "Acme" --no-commit                                            
```                                                                             
                                                                                
---                                                                             
                                                                                
## Testing Considerations                                                       
                                                                                
### Unit Tests                                                                  
- Mock `execSync` for git commands                                              
- Test commit message formatting                                                
- Test error handling                                                           
                                                                                
### Integration Tests                                                           
- Use temporary git repository                                                  
- Test full workflow: create → commit → push                                    
- Verify git log contains correct messages                                      
                                                                                
### Vault Tests                                                                 
- Tests should work even if vault isn't a git repo                              
- Check if git is available before testing git operations                       
                                                                                
---                                                                             
                                                                                
## Future Enhancements                                                          
                                                                                
### 1. Git History in UI                                                        
Show entity history:                                                            
```bash                                                                         
fscrm history accounts/acme-corporation                                         
# Oct 13, 2025 - Created by @steven                                             
# Oct 15, 2025 - Updated lifecycle_stage by @sarah                              
# Oct 20, 2025 - Added contact Jane Doe by @mike                                
```                                                                             
                                                                                
### 2. Undo Last Change                                                         
```bash                                                                         
fscrm undo                                                                      
# Reverts last commit in vault                                                  
```                                                                             
                                                                                
### 3. Diff Preview                                                             
```bash                                                                         
fscrm diff                                                                      
# Shows uncommitted changes in vault                                            
```                                                                             
                                                                                
### 4. Sync Status                                                              
```bash                                                                         
fscrm status                                                                    
# Shows git status of vault                                                     
# "3 files changed, ready to commit"                                            
# "2 commits ahead of origin"                                                   
```                                                                             
                                                                                
### 5. Multi-User Lock Detection                                                
Before editing, check if someone else is editing:                               
```bash                                                                         
# Check if file modified remotely                                               
git fetch                                                                       
git diff origin/main -- vault/accounts/acme.md                                  
```                                                                             
                                                                                
---                                                                             
                                                                                
## Commit Message Examples                                                      
                                                                                
```                                                                             
Create account: Acme Corporation                                                
Create contact: Jane Doe                                                        
Create opportunity: Q1 2025 Enterprise Deal                                     
Create lead: Sarah Johnson                                                      
Create campaign: Q4 2025 Enterprise Outreach                                    
Create product: Enterprise CRM Platform                                         
Create quote: Q1 2025 Enterprise Deal Proposal                                  
Create task: Follow up with Sarah Johnson                                       
Create activity: Discovery Call with Jane                                       
                                                                                
Update account: Acme Corporation                                                
Update contact: Jane Doe - Add phone number                                     
                                                                                
Delete account: Obsolete Corp                                                   
```                                                                             
                                                                                
---                                                                             
                                                                                
## Migration for Existing Vaults                                                
                                                                                
If you have an existing vault without git:                                      
                                                                                
```bash                                                                         
cd vault                                                                        
                                                                                
# Initialize git                                                                
git init                                                                        
                                                                                
# Add all existing files                                                        
git add .                                                                       
git commit -m "Initial import of existing CRM data                              
                                                                                
- 8 accounts                                                                    
- 10 contacts                                                                   
- 8 opportunities                                                               
- 73 total records"                                                             
                                                                                
# Set up remote                                                                 
git remote add origin git@github.com:yourorg/crm-vault.git                      
git push -u origin main                                                         
```                                                                             
                                                                                
---                                                                             
                                                                                
## Alternative: Manual Git Workflow                                             
                                                                                
If you prefer manual control:                                                   
                                                                                
1. Use `--no-commit` flag by default                                            
2. Users manually commit when ready:                                            
                                                                                
```bash                                                                         
# Create multiple records                                                       
fscrm new account "Acme" --no-commit                                            
fscrm new account "TechCorp" --no-commit                                        
fscrm new account "DataCo" --no-commit                                          
                                                                                
# Review changes                                                                
cd vault                                                                        
git status                                                                      
git diff                                                                        
                                                                                
# Commit all at once                                                            
git add .                                                                       
git commit -m "Add 3 new accounts from Q4 outreach"                             
git push                                                                        
```                                                                             
                                                                                
---                                                                             
                                                                                
## Summary                                                                      
                                                                                
**Git-backed vault provides:**                                                  
- ✅ Complete audit trail                                                        
- ✅ Automatic versioning                                                        
- ✅ Backup to remote repository                                                 
- ✅ Collaboration support                                                       
- ✅ Ability to revert mistakes                                                  
- ✅ History of all changes                                                      
                                                                                
**Implementation:**                                                             
- Auto-commit after each entity creation                                        
- Auto-push to remote                                                           
- Meaningful commit messages                                                    
- Graceful error handling                                                       
- Optional flags for batch operations                                           
                                                                                
---                                                                             
                                                                                
**Status:** Design complete, ready for implementation                           
**Next:** Update src/index.ts with git helper functions