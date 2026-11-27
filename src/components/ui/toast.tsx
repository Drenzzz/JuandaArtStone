"use client"
import * as React from "react"
import { Toast as ToastBase } from "@base-ui/react/toast"

export function Toaster({ children }: { children?: React.ReactNode }) {
  return (
    <ToastBase.Provider>
      <ToastBase.Viewport className="fixed top-0 right-0 z-[100] flex w-96 flex-col gap-2 p-4 outline-none" />
      {children}
    </ToastBase.Provider>
  )
}
