import { NavLink, useMatch } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import type { NavItem } from '../config/nav-items';

import { SidebarGroup, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '../../../view/components/ui/sidebar';
import { useSidebar } from '../../../app/hooks/useSidebar';

type TProps = {
    items: NavItem[];
};

export default function MainNav({ items }: TProps) {
    return (
        <SidebarGroup>
            <SidebarMenu>
                {items.map(item => (
                    <MainNavItem key={item.path} item={item} />
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}

function MainNavItem({ item: { path, title, icon: Icon } }: { item: NavItem }) {
    const { t } = useTranslation();
    const { isMobile, toggleSidebar } = useSidebar();
    const isActive = Boolean(useMatch({ path, end: path === '/' }));

    return (
        <SidebarMenuItem>
            <SidebarMenuButton
                tooltip={title}
                asChild
                isActive={isActive}
                onClick={isMobile ? toggleSidebar : () => {}}
            >
                <NavLink to={path} end={path === '/'} title={title}>
                    <Icon size={16} />
                    <span>{t(title)}</span>
                </NavLink>
            </SidebarMenuButton>
        </SidebarMenuItem>
    );
}
