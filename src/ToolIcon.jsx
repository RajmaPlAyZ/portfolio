import { Dynamic } from 'solid-js/web'
import ServerCog from 'lucide-solid/icons/server-cog'
import Blocks from 'lucide-solid/icons/blocks'
import Brain from 'lucide-solid/icons/brain-circuit'
import Search from 'lucide-solid/icons/file-search'
import Bot from 'lucide-solid/icons/bot'
import Workflow from 'lucide-solid/icons/workflow'
import Cpu from 'lucide-solid/icons/cpu'
import Cloud from 'lucide-solid/icons/cloud'
import Monitor from 'lucide-solid/icons/monitor-cog'
import Database from 'lucide-solid/icons/database'
import Code from 'lucide-solid/icons/code-xml'
import Sparkles from 'lucide-solid/icons/sparkles'
import Paint from 'lucide-solid/icons/paintbrush'
import Scan from 'lucide-solid/icons/scan-text'
import Box from 'lucide-solid/icons/box'

const images = import.meta.glob('./icons/*.svg', { eager: true, import: 'default', query: '?url' })
const symbols = {
  'Go Fiber': ServerCog,
  Iced: Monitor,
  wgpu: Cpu,
  Convex: Database,
  StyleX: Paint,
  'Azure DevOps': Cloud,
  MLOps: Workflow,
  'Machine learning': Brain,
  'Generative AI': Sparkles,
  'Document search': Search,
  Chatbots: Bot,
  'Microsoft Search': Scan,
  Languages: Code,
  'Web & native': Blocks,
  'Cloud & infrastructure': Cloud,
  'Containers & delivery': Box,
  'Data & monitoring': Database,
  'Azure OCR': Scan,
}
export default function ToolIcon(props) {
  const source = () =>
    images[
      './icons/' + (props.name === 'C++' ? 'cpp' : props.name.toLowerCase().replace(/[^a-z]/g, '')) + '.svg'
    ]
  return source() ? (
    <img width="23" height="23" src={source()} alt="" />
  ) : (
    <Dynamic component={symbols[props.name] || Code} aria-hidden="true" size={21} />
  )
}
