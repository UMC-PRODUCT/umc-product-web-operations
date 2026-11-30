import type {
  BreadcrumbItem,
  NavItem,
  SideNavigationItem,
} from "@umc-product/react"
import type { ReactNode } from "react"

export type AdminSection = "notices" | "activity" | "recruiting"

/**
 * 배포용 메뉴 노출 제한.
 * false면 공지·챌린저는 유지하고, 활동 하위는 상벌점 관리만 보이게 한다.
 */
export const FULL_NAV_VISIBLE = false

export const HEADER_NAV_ITEMS: NavItem[] = [
  { label: "공지", href: "/notices" },
  { label: "활동 관리", href: "/activity" },
]

/** 제한 모드에서 그룹 하위에 남길 메뉴 href */
const DEPLOY_SIDE_NAV_CHILD_HREFS = new Set(["/activity/points"])

/** 제한 모드에서 숨길 최상위 사이드 메뉴 href */
const DEPLOY_HIDDEN_TOP_LEVEL_HREFS = new Set([
  "/activity/study",
  "/activity/completion",
])

export function resolveAdminSection(pathname: string): AdminSection {
  if (pathname === "/notices" || pathname.startsWith("/notices/")) {
    return "notices"
  }
  if (pathname === "/activity" || pathname.startsWith("/activity/")) {
    return "activity"
  }
  if (pathname === "/recruiting" || pathname.startsWith("/recruiting/")) {
    return "recruiting"
  }
  return "activity"
}

export function getSideNavTitle(section: AdminSection): string {
  switch (section) {
    case "notices":
      return "공지"
    case "activity":
      return "활동 관리"
    case "recruiting":
      return "리크루팅"
  }
}

function filterDeploySideNavItems(
  items: SideNavigationItem[],
): SideNavigationItem[] {
  return items.flatMap((item) => {
    // 큰 분류(챌린저 등)는 유지하고, 하위만 상벌점으로 제한
    if ("children" in item && Array.isArray(item.children)) {
      return [
        {
          ...item,
          children: item.children.filter(
            (child) =>
              "href" in child &&
              typeof child.href === "string" &&
              DEPLOY_SIDE_NAV_CHILD_HREFS.has(child.href),
          ),
        },
      ]
    }
    // 스터디·수료·수상은 배포용으로 숨김
    if (
      "href" in item &&
      typeof item.href === "string" &&
      DEPLOY_HIDDEN_TOP_LEVEL_HREFS.has(item.href)
    ) {
      return []
    }
    return [item]
  })
}

export function getSideNavItems(
  section: AdminSection,
  peopleIcon: ReactNode,
): SideNavigationItem[] {
  const items = ((): SideNavigationItem[] => {
    switch (section) {
      case "notices":
        return [
          { label: "공지 목록", href: "/notices", icon: peopleIcon },
          { label: "공지 작성", href: "/notices/new", icon: peopleIcon },
        ]
      case "activity":
        return [
          {
            label: "챌린저",
            icon: peopleIcon,
            children: [
              { label: "멤버 관리", href: "/activity/members" },
              { label: "상벌점 관리", href: "/activity/points" },
              { label: "일관 부여", href: "/activity/bulk-award" },
              { label: "탈부 관리", href: "/activity/withdrawal" },
            ],
          },
          { label: "스터디", href: "/activity/study", icon: peopleIcon },
          {
            label: "수료·수상",
            href: "/activity/completion",
            icon: peopleIcon,
          },
        ]
      case "recruiting":
        return [{ label: "리크루팅", href: "/recruiting" }]
    }
  })()

  return FULL_NAV_VISIBLE ? items : filterDeploySideNavItems(items)
}

export function getPageBreadcrumbs(
  pathname: string,
  section: AdminSection,
): { breadcrumbs: BreadcrumbItem[]; title: string } {
  switch (section) {
    case "notices":
      if (pathname.startsWith("/notices/new")) {
        return {
          title: "공지작성",
          breadcrumbs: [
            { label: "공지", href: "/notices" },
            { label: "공지 작성" },
          ],
        }
      }
      if (/^\/notices\/[^/]+\/edit$/.test(pathname)) {
        return {
          title: "공지 수정",
          breadcrumbs: [
            { label: "공지", href: "/notices" },
            { label: "공지 목록", href: "/notices" },
            { label: "공지 수정" },
          ],
        }
      }
      if (/^\/notices\/[^/]+$/.test(pathname)) {
        return {
          title: "공지 상세",
          breadcrumbs: [
            { label: "공지", href: "/notices" },
            { label: "공지 목록", href: "/notices" },
            { label: "공지 상세" },
          ],
        }
      }
      return {
        title: "공지목록",
        breadcrumbs: [
          { label: "공지", href: "/notices" },
          { label: "공지 목록" },
        ],
      }
    case "activity": {
      if (
        pathname === "/activity/points" ||
        pathname.startsWith("/activity/points/")
      ) {
        return {
          title: "상벌점 관리",
          breadcrumbs: [
            { label: "활동 관리", href: "/activity" },
            { label: "상벌점 관리" },
          ],
        }
      }
      if (
        pathname === "/activity/withdrawal" ||
        pathname.startsWith("/activity/withdrawal/")
      ) {
        if (
          pathname === "/activity/withdrawal/register" ||
          /\/activity\/withdrawal\/[^/]+\/register$/.test(pathname)
        ) {
          return {
            title: "탈부 등록",
            breadcrumbs: [
              { label: "활동 관리", href: "/activity" },
              { label: "탈부 관리", href: "/activity/withdrawal" },
              { label: "탈부 등록하기" },
            ],
          }
        }
        return {
          title: "탈부 관리",
          breadcrumbs: [
            { label: "활동 관리", href: "/activity" },
            { label: "탈부 관리" },
          ],
        }
      }
      if (pathname.startsWith("/activity/members")) {
        return {
          title: "멤버 관리",
          breadcrumbs: [
            { label: "활동 관리", href: "/activity" },
            { label: "멤버 관리" },
          ],
        }
      }
      if (pathname.startsWith("/activity/bulk-award")) {
        return {
          title: "일관 부여",
          breadcrumbs: [
            { label: "활동 관리", href: "/activity" },
            { label: "일관 부여" },
          ],
        }
      }
      if (pathname.startsWith("/activity/study")) {
        return {
          title: "스터디",
          breadcrumbs: [
            { label: "활동 관리", href: "/activity" },
            { label: "스터디" },
          ],
        }
      }
      if (pathname.startsWith("/activity/completion")) {
        return {
          title: "수료·수상",
          breadcrumbs: [
            { label: "활동 관리", href: "/activity" },
            { label: "수료·수상" },
          ],
        }
      }
      return {
        title: "활동 관리",
        breadcrumbs: [{ label: "활동 관리" }],
      }
    }
    case "recruiting":
      return {
        title: "리크루팅",
        breadcrumbs: [{ label: "리크루팅" }],
      }
  }
}
