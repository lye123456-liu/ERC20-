/* eslint-disable @typescript-eslint/no-unused-vars */

"use client"
import { type ReactNode, useState } from 'react'
import type { AppProps } from 'next/app';
import {  RainbowKitProvider } from '@rainbow-me/rainbowkit'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiProvider } from 'wagmi';
import { config } from '@/wagmi';

// const queryClient = new QueryClient();

// import {
//   arbitrum,
//   base,
//   mainnet,
//   optimism,
//   polygon,
//   sepolia,
// } from 'wagmi/chains'
// import { http } from 'wagmi'; 


// const config = getDefaultConfig({
//   appName: 'RainbowKit App',
//   //  674b1173a7ad31d79debf41108e34479
//   projectId: '280ff3b94f8b65dae869f808148552cb',
//   chains: [
//     mainnet,
//     polygon,
//     optimism,
//     arbitrum,
//     base,
//     sepolia
//     // ...(process.env.NEXT_PUBLIC_ENABLE_TESTNETS === 'true' ? [sepolia] : []),
//   ],
//   transports: {
//     // 替换之前 不可用的 https://rpc.sepolia.org/
//     [sepolia.id]: http('https://sepolia.infura.io/v3/87bbb779d43f4535b3603bbd37ba8046')
//   },
//   ssr: true,
// })

export function Prodivers({ children }: { children: ReactNode }) {
// export function Prodivers({ Component, pageProps }: AppProps) {
  const [queryClient] = useState(() => new QueryClient(
    // {
    //     defaultOptions: {
    //       queries: {
    //         // With SSR, we usually want to set some default staleTime
    //         // above 0 to avoid refetching immediately on the client
    //         staleTime: 60 * 1000,
    //       }
    //     }
    // }
  ))
  // const [newConfig] = useState(() => config)
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
         {/* <Component {...pageProps} /> */}
         { children }
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}