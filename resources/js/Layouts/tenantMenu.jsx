import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import SportsSoccerOutlinedIcon from '@mui/icons-material/SportsSoccerOutlined';
import LeaderboardOutlinedIcon from '@mui/icons-material/LeaderboardOutlined';
import MilitaryTechOutlinedIcon from '@mui/icons-material/MilitaryTechOutlined';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import SwapHorizOutlinedIcon from '@mui/icons-material/SwapHorizOutlined';
import NewspaperOutlinedIcon from '@mui/icons-material/NewspaperOutlined';
import CollectionsOutlinedIcon from '@mui/icons-material/CollectionsOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import SportsOutlinedIcon from '@mui/icons-material/SportsOutlined';

/**
 * Menú del panel de liga: una sola fuente de verdad para el Sidebar y el Dashboard.
 * Las rutas, permisos y roles son exactamente los que ya existían.
 */
export const menuSections = [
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
            { name: 'Transferencias', route: 'tenant.transferencias.index', icon: <SwapHorizOutlinedIcon fontSize="small" />,   perm: 'transferencias.ver' },
            { name: 'Árbitros',       route: 'tenant.arbitros.index',       icon: <SportsOutlinedIcon fontSize="small" />,      perm: 'arbitros.ver' },
        ],
    },
    {
        title: 'Resultados y Palmarés',
        items: [
            { name: 'Tablas',     route: 'tenant.tablas.index',     icon: <LeaderboardOutlinedIcon fontSize="small" />,      perm: 'partidos.ver' },
            { name: 'Goleadores', route: 'tenant.goleadores.index', icon: <MilitaryTechOutlinedIcon fontSize="small" />,     perm: 'partidos.ver' },
            { name: 'Campeones',  route: 'tenant.campeones.index',  icon: <WorkspacePremiumOutlinedIcon fontSize="small" />, perm: 'campeones.ver' },
        ],
    },
    {
        title: 'Portal y Sistema',
        items: [
            { name: 'Noticias',       route: 'tenant.noticias.index',       icon: <NewspaperOutlinedIcon fontSize="small" />,      perm: 'noticias.ver' },
            { name: 'Galerías',       route: 'tenant.galerias.index',       icon: <CollectionsOutlinedIcon fontSize="small" />,    perm: 'galerias.ver' },
            { name: 'Patrocinadores', route: 'tenant.patrocinadores.index', icon: <StorefrontOutlinedIcon fontSize="small" />,     perm: 'patrocinadores.ver' },
            { name: 'Usuarios',       route: 'tenant.usuarios.index',       icon: <ManageAccountsOutlinedIcon fontSize="small" />, requiredRole: 'Administrador Liga' },
            { name: 'Mi plan',        route: 'tenant.plan.index',           icon: <WorkspacePremiumOutlinedIcon fontSize="small" />,   requiredRole: 'Administrador Liga' },
            { name: 'Configuración',  route: 'tenant.configuracion.index',  icon: <SettingsOutlinedIcon fontSize="small" />,       requiredRole: 'Administrador Liga' },
        ],
    },];

/** Filtra el menú según roles y permisos del usuario autenticado. */
export function filtrarMenu(roles = [], permissions = []) {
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

    return menuSections
        .map((section) => ({ ...section, items: section.items.filter(tieneAcceso) }))
        .filter((section) => section.items.length > 0);
}
