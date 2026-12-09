import type { ContentConfig } from '@vike-vue-content/shared/types'
import highlight from "vike-vue-content/comark/highlight";
import mermaid from '@comark/plugin-beautiful-mermaid'
import { Mermaid } from '@comark/plugin-beautiful-mermaid/vue'
import Alert from '../components/Alert.vue'
import Badge from '../components/Badge.vue'

export default {
  plugins: [
    highlight(),
    mermaid(),
  ],
  components: {
    Mermaid,
    Alert,
    Badge,
  },
} satisfies ContentConfig
