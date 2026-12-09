import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import SidebarSearch from '../index'

// Mock Next.js router
jest.mock('next/router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    route: '/app/dashboard',
  }),
}))

const mockSideBarMenu = [
  {
    key: 'dashboard',
    name: 'Dashboard',
    icon: <div>Dashboard Icon</div>,
    path: '/app/dashboard',
    menus: []
  },
  {
    key: 'master',
    name: 'Master Data',
    icon: <div>Master Icon</div>,
    path: '/app/master',
    menus: [
      {
        key: 'organizations',
        name: 'Organisasi',
        icon: <div>Org Icon</div>,
        path: '/app/master/organizations'
      },
      {
        key: 'employees',
        name: 'Karyawan',
        icon: <div>Employee Icon</div>,
        path: '/app/master/employees'
      }
    ]
  }
]

describe('SidebarSearch', () => {
  it('renders search input', () => {
    render(<SidebarSearch sideBarMenu={mockSideBarMenu} />)
    
    const searchInput = screen.getByPlaceholderText(/Cari menu/)
    expect(searchInput).toBeInTheDocument()
  })

  it('shows search results when typing', () => {
    render(<SidebarSearch sideBarMenu={mockSideBarMenu} />)
    
    const searchInput = screen.getByPlaceholderText(/Cari menu/)
    fireEvent.change(searchInput, { target: { value: 'organisasi' } })
    
    expect(screen.getByText('Organisasi')).toBeInTheDocument()
    expect(screen.getByText('Master Data')).toBeInTheDocument()
  })

  it('filters menu items correctly', () => {
    render(<SidebarSearch sideBarMenu={mockSideBarMenu} />)
    
    const searchInput = screen.getByPlaceholderText(/Cari menu/)
    fireEvent.change(searchInput, { target: { value: 'karyawan' } })
    
    expect(screen.getByText('Karyawan')).toBeInTheDocument()
    expect(screen.queryByText('Organisasi')).not.toBeInTheDocument()
  })

  it('clears search when clear button is clicked', () => {
    render(<SidebarSearch sideBarMenu={mockSideBarMenu} />)
    
    const searchInput = screen.getByPlaceholderText(/Cari menu/)
    fireEvent.change(searchInput, { target: { value: 'test' } })
    
    const clearButton = screen.getByTestId('ClearIcon')
    fireEvent.click(clearButton)
    
    expect(searchInput).toHaveValue('')
  })
})