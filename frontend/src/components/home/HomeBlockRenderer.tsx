import type { HomeBlock } from '../../api/client'
import BlockBanner from './BlockBanner'
import BlockProductCarousel from './BlockProductCarousel'
import BlockProductGrid from './BlockProductGrid'
import BlockCategoryBlocks from './BlockCategoryBlocks'

type Props = { block: HomeBlock }

export default function HomeBlockRenderer({ block }: Props) {
  if (!block.visible) return null
  const config = block.config || {}
  switch (block.type) {
    case 'banner':
      return <BlockBanner config={config} />
    case 'product_carousel':
      return <BlockProductCarousel config={config} />
    case 'product_grid':
      return <BlockProductGrid config={config} />
    case 'category_blocks':
      return <BlockCategoryBlocks config={config} />
    default:
      return null
  }
}
