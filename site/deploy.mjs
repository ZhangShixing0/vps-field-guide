// Publish just the verified static tree. Use a separate Git index and a fast-forward push.
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
const git=(args,opts={})=>execFileSync('git',args,{encoding:'utf8',...opts}).trim()
const root=resolve('site/.vitepress/dist')
if(!existsSync(join(root,'.nojekyll')))throw Error('Run npm run build first')
const tmp=mkdtempSync(join(tmpdir(),'field-pages-'))
try{
 const prior=git(['ls-remote','--heads','origin','gh-pages']).split(/\s/)[0]
 if(prior)git(['fetch','origin','gh-pages'])
 const env={...process.env,GIT_INDEX_FILE:join(tmp,'index'),GIT_DIR:git(['rev-parse','--absolute-git-dir']),GIT_WORK_TREE:root}
 const stage=(...args)=>git(args,{cwd:root,env})
 stage('read-tree','--empty')
 // Preserve checksummed release downloads, including Windows line endings in the text guides.
 stage('-c','core.autocrlf=false','add','-f','--','.')
 const tree=stage('write-tree')
 const commit=git(['commit-tree',tree,...(prior?['-p',prior]:[]),'-m','Publish guide from '+git(['rev-parse','--short','HEAD'])])
 git(['push','origin',commit+':refs/heads/gh-pages'])
 console.log(commit)
}finally{rmSync(tmp,{recursive:true,force:true})}
