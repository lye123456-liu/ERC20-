import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import {
  arbitrum,
  base,
  mainnet,
  optimism,
  polygon,
  sepolia,
} from 'wagmi/chains'
// import { http } from 'wagmi';
export const config = getDefaultConfig({
  appName: 'RainbowKit App',
  //  674b1173a7ad31d79debf41108e34479
  projectId: '94066ab3be2718981f226c7407038ba4',
  // projectId: '280ff3b94f8b65dae869f808148552cb',
  chains: [
    mainnet,
    polygon,
    optimism,
    arbitrum,
    base,
    sepolia
    // ...(process.env.NEXT_PUBLIC_ENABLE_TESTNETS === 'true' ? [sepolia] : []),
  ],
  // transports: {
  //   // 替换之前 不可用的 https://rpc.sepolia.org/
  //   [sepolia.id]: http('https://sepolia.infura.io/v3/87bbb779d43f4535b3603bbd37ba8046')
  // },
  ssr: true
})
