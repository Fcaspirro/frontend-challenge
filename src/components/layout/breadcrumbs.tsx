import { Link } from '@tanstack/react-router'
import { Fragment } from 'react'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb'
import { cn } from '@/lib/utils'

export interface Crumb {
  label: string
  to?: '/' | '/market' | '/cart'
}

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <Breadcrumb className={cn('hidden md:block', className)}>
      <BreadcrumbList className="gap-1.5 text-sm font-bold text-foreground sm:gap-1.5">
        {items.map((item, index) => (
          <Fragment key={item.label}>
            {index > 0 ? (
              <li role="presentation" aria-hidden="true">
                /
              </li>
            ) : null}
            <BreadcrumbItem>
              {item.to ? (
                <BreadcrumbLink asChild className="text-foreground hover:text-primary">
                  <Link to={item.to}>{item.label}</Link>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage className="font-bold text-foreground">{item.label}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
