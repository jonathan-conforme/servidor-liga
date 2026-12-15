import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import FlashMessage from '@/Components/FlashMessage';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

// Material UI Icons
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import SportsSoccerOutlinedIcon from '@mui/icons-material/SportsSoccerOutlined';
import LeaderboardOutlinedIcon from '@mui/icons-material/LeaderboardOutlined';
import MilitaryTechOutlinedIcon from '@mui/icons-material/MilitaryTechOutlined';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import SwapHorizOutlinedIcon from '@mui/icons-material/SwapHorizOutlined';
import NewspaperOutlinedIcon from '@mui/icons-material/NewspaperOutlined';
import CollectionsOutlinedIcon from '@mui/icons-material/CollectionsOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import SportsOutlinedIcon from '@mui/icons-material/SportsOutlined';

export default function TenantLayout({ header, children }) {
    const user = usePage().props.auth?.user;
    const { tenantSinSuscripcion = false } = usePage().props;
    const { roles = [], permissions = [] } = usePage().props.auth ?? {};

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const getInitials = (name) => {
        if (!name) return 'U';
        return name
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
    };

    const puede = (permiso) => {
        if (roles.includes('Super Admin') || roles.includes('Administrador Liga')) return true;
        return permissions.includes(permiso);
    };

    const tieneAcceso = (link) => {
        if (link.requiredRole) {
            return roles.includes(link.requiredRole) || roles.includes('Super Admin');
        }
        if (link.perm) {
            return puede(link.perm);
        }
        return true;
    };

    // Menú estructurado por secciones lógicas (mismas rutas, roles y permisos intactos)
    const menuSections = [
        {
            title: 'Competición',
            items: [
                { name: 'Categorías',    route: 'tenant.categorias.index',    icon: <CategoryOutlinedIcon fontSize="small" />,      perm: 'categorias.ver' },
                { name: 'Torneos',       route: 'tenant.torneos.index',       icon: <EmojiEventsOutlinedIcon fontSize="small" />,   perm: 'torneos.ver' },
                { name: 'Inscripciones', route: 'tenant.inscripciones.index', icon: <HowToRegOutlinedIcon fontSize="small" />,      perm: 'inscripciones.ver' },
                { name: 'Jornadas',      route: 'tenant.jornadas.index',      icon: <EventNoteOutlinedIcon fontSize="small" />,     perm: 'jornadas.ver' },
                { name: 'Partidos',      route: 'tenant.partidos.index',      icon: <SportsSoccerOutlinedIcon fontSize="small" />,  perm: 'partidos.ver' },
            ],
        },
        {
            title: 'Clubes y Plantillas',
            items: [
                { name: 'Equipos',        route: 'tenant.equipos.index',        icon: <GroupsOutlinedIcon fontSize="small" />,      perm: 'equipos.ver' },
                { name: 'Jugadores',      route: 'tenant.jugadores.index',      icon: <PersonOutlinedIcon fontSize="small" />,      perm: 'jugadores.ver' },
                { name: 'Transferencias', route: 'tenant.transferencias.index', icon: <SwapHorizOutlinedIcon fontSize="small" />,   perm: 'jugadores.ver' },
                { name: 'Árbitros',       route: 'tenant.arbitros.index',       icon: <SportsOutlinedIcon fontSize="small" />,      perm: 'arbitros.ver' },
            ],
        },
        {
            title: 'Resultados y Palmarés',
            items: [
                { name: 'Tablas',     route: 'tenant.tablas.index',     icon: <LeaderboardOutlinedIcon fontSize="small" />,      perm: 'partidos.ver' },
                { name: 'Goleadores', route: 'tenant.goleadores.index', icon: <MilitaryTechOutlinedIcon fontSize="small" />,     perm: 'partidos.ver' },
                { name: 'Campeones',  route: 'tenant.campeones.index',  icon: <WorkspacePremiumOutlinedIcon fontSize="small" />, perm: 'torneos.ver' },
            ],
        },
        {
            title: 'Portal y Sistema',
            items: [
                { name: 'Noticias',       route: 'tenant.noticias.index',       icon: <NewspaperOutlinedIcon fontSize="small" />,      requiredRole: 'Administrador Liga' },
                { name: 'Galerías',       route: 'tenant.galerias.index',       icon: <CollectionsOutlinedIcon fontSize="small" />,    requiredRole: 'Administrador Liga' },
                { name: 'Patrocinadores', route: 'tenant.patrocinadores.index', icon: <StorefrontOutlinedIcon fontSize="small" />,     requiredRole: 'Administrador Liga' },
                { name: 'Usuarios',       route: 'tenant.usuarios.index',       icon: <ManageAccountsOutlinedIcon fontSize="small" />, requiredRole: 'Administrador Liga' },
                { name: 'Configuración',  route: 'tenant.configuracion.index',  icon: <SettingsOutlinedIcon fontSize="small" />,       requiredRole: 'Administrador Liga' },
            ],
        },
    ]
        .map((section) => ({
            ...section,
            items: section.items.filter(tieneAcceso),
        }))
        .filter((section) => section.items.length > 0);

    const primaryRole = roles[0] || 'Liga Activa';

    return (
        <div className="min-h-screen bg-slate-50/80 flex flex-col md:flex-row">
            {/* MOBILE HEADER */}
            <div className="bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 py-3 flex items-center justify-between md:hidden sticky top-0 z-40">
                <Link href="/" className="flex items-center gap-2.5">
                    <ApplicationLogo className="h-8 w-auto" />
                    <span className="font-bold text-slate-900 tracking-tight">Liga Manager</span>
                </Link>

                <button
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    aria-label="Abrir menú"
                    className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
                >
                    {isSidebarOpen ? <CloseIcon fontSize="small" /> : <MenuIcon fontSize="small" />}
                </button>
            </div>

            {/* SIDEBAR */}
            <aside
                className={`
                    fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200/80
                    ${isSidebarOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'}
                    transition-transform duration-200 ease-out
                    md:translate-x-0 md:sticky md:top-0 md:h-screen md:flex md:shadow-none
                    flex-col justify-between shrink-0
                `}
            >
                {/* LOGO HEADER */}
                <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100 shrink-0">
                    <Link href="/" className="flex items-center gap-2.5">
                        <ApplicationLogo className="h-8 w-auto" />
                        <div className="leading-tight">
                            <span className="font-bold text-slate-900 tracking-tight block">Liga Manager</span>
                            <span className="text-[10px] font-semibold uppercase tracking-widest text-indigo-600">
                                Panel Oficial
                            </span>
                        </div>
                    </Link>

                    <button
                        onClick={() => setIsSidebarOpen(false)}
                        className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                        aria-label="Cerrar menú"
                    >
                        <CloseIcon fontSize="small" />
                    </button>
                </div>

                {/* NAVEGACIÓN AGRUPADA CON SCROLL INDEPENDIENTE */}
                <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
                    {!tenantSinSuscripcion ? (
                        menuSections.map((section) => (
                            <div key={section.title}>
                                <p className="px-3.5 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                    {section.title}
                                </p>
                                <div className="space-y-0.5">
                                    {section.items.map((link) => {
                                        const active =
                                            route().current(link.route) ||
                                            route().current(`${link.route.replace('.index', '')}.*`);

                                        return (
                                            <Link
                                                key={link.name}
                                                href={route().has(link.route) ? route(link.route) : '#'}
                                                onClick={() => setIsSidebarOpen(false)}
                                                className={`
                                                    group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all duration-150
                                                    ${
                                                        active
                                                            ? 'bg-indigo-50/90 text-indigo-700 font-semibold shadow-xs ring-1 ring-indigo-600/10'
                                                            : 'text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-900'
                                                    }
                                                `}
                                            >
                                                <span
                                                    className={`transition-colors ${
                                                        active
                                                            ? 'text-indigo-600'
                                                            : 'text-slate-400 group-hover:text-slate-600'
                                                    }`}
                                                >
                                                    {link.icon}
                                                </span>
                                                <span className="truncate">{link.name}</span>
                                                {active && (
                                                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600" />
                                                )}
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="px-3.5 py-3 bg-amber-50 text-amber-800 text-xs rounded-xl font-medium border border-amber-200 flex gap-2.5 items-start">
                            <WarningAmberOutlinedIcon fontSize="small" className="shrink-0 mt-0.5 text-amber-600" />
                            <span>Menú temporalmente deshabilitado por falta de pago.</span>
                        </div>
                    )}
                </nav>

                {/* TARJETA DE USUARIO INFERIOR */}
                <div className="p-3.5 border-t border-slate-100 bg-slate-50/70 shrink-0">
                    <div className="flex items-center gap-3 px-1.5">
                        <div className="h-9 w-9 shrink-0 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 flex items-center justify-center text-white text-xs font-bold shadow-xs">
                            {getInitials(user?.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-slate-800 truncate">{user?.name || 'Usuario'}</p>
                            <p className="text-[11px] font-medium text-slate-500 truncate">{primaryRole}</p>
                        </div>
                    </div>

                    {/* Acciones rápidas en móvil */}
                    <div className="mt-3 pt-2.5 border-t border-slate-200/70 grid grid-cols-2 gap-2 md:hidden">
                        <Link
                            href={route('profile.edit')}
                            className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:text-indigo-600"
                        >
                            <AccountCircleOutlinedIcon fontSize="small" />
                            <span>Perfil</span>
                        </Link>
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-white border border-red-100 hover:bg-red-50"
                        >
                            <LogoutOutlinedIcon fontSize="small" />
                            <span>Salir</span>
                        </Link>
                    </div>
                </div>
            </aside>

            {/* OVERLAY MOBILE */}
            {isSidebarOpen && (
                <div
                    onClick={() => setIsSidebarOpen(false)}
                    className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px] z-40 md:hidden"
                />
            )}

            {/* CONTENT AREA */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* DESKTOP HEADER */}
                <header className="hidden md:flex h-16 bg-white/90 backdrop-blur border-b border-slate-200/80 items-center justify-between px-8 sticky top-0 z-30">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        <CalendarMonthOutlinedIcon sx={{ fontSize: 16 }} className="text-slate-400" />
                        <span>Sistema de Gestión Deportiva</span>
                    </div>

                    <Dropdown>
                        <Dropdown.Trigger>
                            <button
                                type="button"
                                className="inline-flex items-center gap-2.5 py-1.5 px-2.5 rounded-xl text-slate-700 hover:bg-slate-100/80 hover:text-slate-900 font-medium text-sm transition-colors focus:outline-none"
                            >
                                <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                                    {getInitials(user?.name)}
                                </div>
                                <div className="text-left hidden lg:block">
                                    <p className="text-sm font-semibold text-slate-800 leading-none">{user?.name || 'Mi Cuenta'}</p>
                                    <p className="text-[11px] text-slate-400 mt-0.5 leading-none">{user?.email || ''}</p>
                                </div>
                                <KeyboardArrowDownIcon fontSize="small" className="text-slate-400" />
                            </button>
                        </Dropdown.Trigger>

                        <Dropdown.Content>
                            <Dropdown.Link href={route('profile.edit')}>
                                <div className="flex items-center gap-2">
                                    <AccountCircleOutlinedIcon fontSize="small" className="text-slate-500" />
                                    Perfil
                                </div>
                            </Dropdown.Link>

                            <Dropdown.Link href={route('logout')} method="post" as="button">
                                <div className="flex items-center gap-2 text-red-600 font-medium">
                                    <LogoutOutlinedIcon fontSize="small" />
                                    Cerrar sesión
                                </div>
                            </Dropdown.Link>
                        </Dropdown.Content>
                    </Dropdown>
                </header>

                <FlashMessage />

                {/* ALERTA GLOBAL DE BLOQUEO DEBAJO DEL HEADER */}
                {tenantSinSuscripcion && (
                    <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm border-b border-amber-600">
                        <div className="flex items-center gap-3 text-center sm:text-left">
                            <WarningAmberOutlinedIcon className="hidden sm:block" />
                            <div>
                                <p className="font-bold text-sm sm:text-base">Liga Suspendida o Sin Plan Activo</p>
                                <p className="text-xs text-slate-100">
                                    Las funciones operativas están bloqueadas. Contacta al soporte o regulariza tu pago.
                                </p>
                            </div>
                        </div>
                        <Link
                            href="#"
                            className="bg-white text-orange-700 px-4 py-1.5 rounded-xl text-xs font-bold hover:bg-orange-50 transition shadow-sm whitespace-nowrap"
                        >
                            Renovar Suscripción
                        </Link>
                    </div>
                )}

                <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
                    {!tenantSinSuscripcion && header && (
                        <div className="mb-6">
                            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{header}</h1>
                        </div>
                    )}

                    {/* BLOQUEO VISUAL DEL PANEL CENTRAL */}
                    {tenantSinSuscripcion ? (
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 sm:p-12 shadow-xs text-center max-w-xl mx-auto mt-8">
                            <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-200">
                                <WarningAmberOutlinedIcon fontSize="large" />
                            </div>
                            <h2 className="text-xl font-bold text-slate-800">Acceso Denegado al Dashboard</h2>
                            <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                                Detectamos que el periodo de prueba o la suscripción contratada para esta liga ha caducado.
                                Para reactivar la administración de equipos, árbitros y torneos, solicita la activación de un plan.
                            </p>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs">
                            {children}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
