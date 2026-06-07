 
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'

import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { metaMask } from 'wagmi/connectors';
//  解决服务端渲染与客户端组件渲染不一致冲突的水合问题
import { useEffect, useState } from 'react'

// export function ClientOnlyThing() {
//   const [mounted, setMounted] = useState(false)

//   useEffect(() => {
//     setMounted(true)
//   }, [])

//   if (!mounted) return null

//   return <div></div>
// }

export default function WalletConnection() {
     // 查询钱包账户地址
       const account = useAccount()
     // 查询钱包连接状态
      const { connectors, connect, status, error } = useConnect()
       // 断开钱包连接
       const { disconnect } = useDisconnect()
      useEffect(() => {
         console.log(account)
       },[account,connectors, connect, status, error])
   
  return (
    <div className="bg-gray-50 p-4 rounded-lg mb-6">
      <h2 className="text-lg font-semibold mb-3">1. 连接钱包</h2>
      {account.status === 'connected' ? (
        <div className="space-y-2">
          <p className="text-sm text-gray-600">
            已连接: <span className="font-mono text-xs">{account.address}</span>
          </p>
          <button
            onClick={() => disconnect()}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
          >
            断开连接
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {connectors.map((connector) => (
            <button
              key={connector.id}
              onClick={() => connect({ connector })}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition mr-2"
            >
              连接 {connector.name}
            </button>
          ))}
          {status === 'pending' && <p className="text-sm text-yellow-600">连接中...</p>}
          {error && <p className="text-sm text-red-500">{error.message}</p>}
        </div>
      )}
    </div>
  )
}
// export default function WalletConnection() {
//   const { address, isConnected } = useAccount();
//   const { connect } = useConnect();
//   const { disconnect } = useDisconnect();

//   if (isConnected) {
//     return (
//       <div className="flex gap-4 items-center">
//         <span className="text-sm text-gray-600">
//           {address?.slice(0, 6)}...{address?.slice(-4)}
//         </span>
//         <button
//           onClick={() => disconnect()}
//           className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
//         >
//           Disconnect
//         </button>
//       </div>
//     );
//   }

//   return (
//     <button
//       onClick={() => connect({ connector: metaMask() })}
//       className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
//     >
//       Connect Wallet
//     </button>
//   );
// }
