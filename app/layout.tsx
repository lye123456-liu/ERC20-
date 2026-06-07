/* eslint-disable @typescript-eslint/no-unused-vars */
// "use client"
import '@/styles/globals.css';
import '@rainbow-me/rainbowkit/styles.css';
import type { ReactNode } from 'react'
import { Prodivers } from './providers';
import type { AppProps } from 'next/app';

// import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// import { WagmiProvider } from 'wagmi';
// import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
// import { config } from '../wagmi';

// const client = new QueryClient();
// export default function  RootLayout({ Component, pageProps }: AppProps) {
export default function  RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* <Component {...pageProps} /> */}
        <Prodivers>{children}</Prodivers> 
        {/* <Prodivers {...pageProps}></Prodivers>  */}
      </body>
    </html>
  );
}
// export default function MyApp({ Component, pageProps }: AppProps) {
//   return (
//     <WagmiProvider config={config}>
//       <QueryClientProvider client={client}>
//         <RainbowKitProvider>
//           <Component {...pageProps} />
//         </RainbowKitProvider>
//       </QueryClientProvider>
//     </WagmiProvider>
//   );
// }