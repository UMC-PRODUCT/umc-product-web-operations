import { createFileRoute, redirect } from "@tanstack/react-router"

import { FULL_NAV_VISIBLE } from "@/widgets/admin-shell/nav"

export const Route = createFileRoute("/_admin/")({
  beforeLoad: () => {
    throw redirect({
      to: FULL_NAV_VISIBLE ? "/notices" : "/activity/points",
    })
  },
})
