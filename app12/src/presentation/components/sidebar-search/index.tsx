import React, { useState, useMemo } from 'react'
import {
  TextField,
  InputAdornment,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Typography,
  Box,
  Chip
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import ClearIcon from '@mui/icons-material/Clear'
import { useRouter } from 'next/router'

interface MenuItem {
  key: string
  name: string
  icon: React.ReactNode
  path: string
  menus?: MenuItem[]
}

interface SidebarSearchProps {
  sideBarMenu: MenuItem[]
  onMenuClick?: (menu: MenuItem) => void
}

const SidebarSearch: React.FC<SidebarSearchProps> = ({ sideBarMenu, onMenuClick }) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchActive, setIsSearchActive] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [isFocused, setIsFocused] = useState(false)
  const router = useRouter()
  const inputRef = React.useRef<HTMLInputElement>(null)

  // Global keyboard shortcut (Ctrl+K)
  React.useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleGlobalKeyDown)
    return () => document.removeEventListener('keydown', handleGlobalKeyDown)
  }, [])

  // Flatten all menu items for search
  const allMenuItems = useMemo(() => {
    const items: Array<MenuItem & { parentName?: string }> = []
    
    sideBarMenu.forEach(mainMenu => {
      // Add sub menus with parent reference (skip main menu for cleaner search)
      if (mainMenu.menus && mainMenu.menus.length > 0) {
        mainMenu.menus.forEach(subMenu => {
          items.push({
            ...subMenu,
            parentName: mainMenu.name
          })
        })
      } else {
        // Add main menu if it has no sub menus (like Dashboard)
        items.push(mainMenu)
      }
    })
    
    return items
  }, [sideBarMenu])

  // Filter menu items based on search query
  const filteredMenuItems = useMemo(() => {
    if (!searchQuery.trim()) return []
    
    const query = searchQuery.toLowerCase()
    return allMenuItems.filter(item =>
      item.name.toLowerCase().includes(query) ||
      item.key.toLowerCase().includes(query) ||
      (item.parentName && item.parentName.toLowerCase().includes(query))
    )
  }, [searchQuery, allMenuItems])

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setSearchQuery(value)
    setIsSearchActive(value.length > 0)
    setSelectedIndex(-1)
  }

  const handleClearSearch = () => {
    setSearchQuery('')
    setIsSearchActive(false)
    setSelectedIndex(-1)
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!isSearchActive || filteredMenuItems.length === 0) return

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setSelectedIndex(prev => 
          prev < filteredMenuItems.length - 1 ? prev + 1 : 0
        )
        break
      case 'ArrowUp':
        event.preventDefault()
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : filteredMenuItems.length - 1
        )
        break
      case 'Enter':
        event.preventDefault()
        if (selectedIndex >= 0 && selectedIndex < filteredMenuItems.length) {
          handleMenuItemClick(filteredMenuItems[selectedIndex])
        }
        break
      case 'Escape':
        handleClearSearch()
        break
    }
  }

  const handleMenuItemClick = async (item: MenuItem) => {
    try {
      await router.push(item.path)
      setSearchQuery('')
      setIsSearchActive(false)
      onMenuClick?.(item)
    } catch (error) {
      console.error('Navigation error:', error)
    }
  }

  return (
    <Box sx={{ position: 'relative', width: '100%', mb: 2 }}>
      <TextField
        fullWidth
        size="small"
        placeholder={isFocused ? "Cari menu..." : "Cari menu... (Ctrl+K)"}
        value={searchQuery}
        onChange={handleSearchChange}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        inputRef={inputRef}
        sx={{ 
          '& .MuiInputBase-root': {
            height: 36,
            fontSize: '0.875rem'
          }
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: '#9e9e9e', fontSize: 18 }} />
            </InputAdornment>
          ),
          endAdornment: searchQuery && (
            <InputAdornment position="end">
              <ClearIcon
                sx={{ 
                  color: '#9e9e9e', 
                  fontSize: 16, 
                  cursor: 'pointer',
                  '&:hover': { color: '#666' }
                }}
                onClick={handleClearSearch}
              />
            </InputAdornment>
          ),
          sx: {
            backgroundColor: '#2a2a2a',
            color: '#fff',
            borderRadius: 2,
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: '#555',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: '#777',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#F0B10D',
              borderWidth: 2,
            },
            '& input': {
              color: '#fff',
              fontSize: '0.875rem',
            },
            '& input::placeholder': {
              color: '#aaa',
              opacity: 1,
            },
          }
        }}
      />

      {/* Search Results */}
      {isSearchActive && (
        <Paper
          elevation={8}
          sx={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            width: '100%',
            zIndex: 1000,
            backgroundColor: '#2a2a2a',
            border: '1px solid #555',
            borderRadius: 2,
            mt: 0.5,
            maxHeight: 240,
            overflow: 'auto',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
            '&::-webkit-scrollbar': {
              width: 6,
            },
            '&::-webkit-scrollbar-track': {
              backgroundColor: '#1a1a1a',
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: '#666',
              borderRadius: 3,
              '&:hover': {
                backgroundColor: '#777',
              },
            },
          }}
        >
          {filteredMenuItems.length > 0 ? (
            <List sx={{ py: 0 }}>
              {filteredMenuItems.map((item, index) => (
                <ListItemButton
                  key={`${item.key}-${index}`}
                  onClick={() => handleMenuItemClick(item)}
                  sx={{
                    py: 1,
                    px: 1.5,
                    borderRadius: 1,
                    mx: 0.5,
                    my: 0.25,
                    backgroundColor: selectedIndex === index ? '#4a4a4a' : 'transparent',
                    '&:hover': {
                      backgroundColor: '#3a3a3a',
                      transform: 'translateX(2px)',
                      transition: 'all 0.2s ease',
                    },
                    '&:active': {
                      backgroundColor: '#4a4a4a',
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          variant="body2"
                          sx={{ color: '#fff', fontWeight: 500, fontSize: '0.8rem' }}
                        >
                          {item.name}
                        </Typography>
                        {item.parentName && (
                          <Chip
                            label={item.parentName}
                            size="small"
                            sx={{
                              height: 16,
                              fontSize: '0.6rem',
                              backgroundColor: '#F0B10D',
                              color: '#000',
                              fontWeight: 500,
                              '& .MuiChip-label': {
                                px: 0.75,
                              },
                            }}
                          />
                        )}
                      </Box>
                    }
                  />
                </ListItemButton>
              ))}
            </List>
          ) : (
            <Box sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: '#9e9e9e' }}>
                Tidak ada menu yang ditemukan
              </Typography>
            </Box>
          )}
        </Paper>
      )}
    </Box>
  )
}

export default SidebarSearch