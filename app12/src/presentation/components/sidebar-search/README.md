# Sidebar Search Component

Komponen pencarian untuk sidebar yang memungkinkan pengguna mencari menu dengan cepat.

## Features

- **Real-time Search**: Pencarian langsung saat mengetik
- **Keyboard Navigation**: Navigasi menggunakan arrow keys, Enter, dan Escape
- **Global Shortcut**: Tekan `Ctrl+K` (atau `Cmd+K` di Mac) untuk fokus ke search box
- **Visual Feedback**: Highlight untuk item yang dipilih dengan keyboard
- **Parent Context**: Menampilkan kategori parent untuk sub-menu
- **Responsive Design**: Menyesuaikan dengan tema sidebar yang ada

## Usage

```tsx
import SidebarSearch from '@components/sidebar-search'

const MyComponent = () => {
  const handleMenuClick = (menu) => {
    console.log('Menu clicked:', menu)
  }

  return (
    <SidebarSearch 
      sideBarMenu={menuData} 
      onMenuClick={handleMenuClick}
    />
  )
}
```

## Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `sideBarMenu` | `MenuItem[]` | Yes | Array menu items untuk dicari |
| `onMenuClick` | `(menu: MenuItem) => void` | No | Callback saat menu item diklik |

## MenuItem Interface

```tsx
interface MenuItem {
  key: string
  name: string
  icon: React.ReactNode
  path: string
  menus?: MenuItem[]
}
```

## Keyboard Shortcuts

- `Ctrl+K` / `Cmd+K`: Fokus ke search box
- `Arrow Down`: Pilih item berikutnya
- `Arrow Up`: Pilih item sebelumnya
- `Enter`: Navigasi ke item yang dipilih
- `Escape`: Clear search dan tutup dropdown

## Styling

Komponen menggunakan Material-UI dengan custom styling yang sesuai dengan tema sidebar:
- Background: `#2a2a2a`
- Border: `#555`
- Focus color: `#F0B10D` (brand color)
- Hover effects dengan smooth transitions

## Search Logic

1. Mencari di nama menu (`name`)
2. Mencari di key menu (`key`)
3. Mencari di nama parent menu (`parentName`)
4. Case-insensitive search
5. Prioritas pada sub-menu, main menu tanpa sub-menu juga disertakan

## Integration

Komponen ini terintegrasi dengan:
- Next.js Router untuk navigasi
- Material-UI untuk styling
- Sidebar theme yang konsisten