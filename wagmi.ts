import { createConfig, http } from 'wagmi';
import { mainnet, sepolia } from 'wagmi/chains';
export function getConfig() {
  return createConfig({
     chains: [mainnet, sepolia],
     ssr: true,
     transports: {
      [mainnet.id]: http(),
      [sepolia.id]: http()
      // [sepolia.id]: http(process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL),
    }
  })
}
declare module 'wagmi' {
  interface Register {
    config: ReturnType<typeof getConfig>
  }
}