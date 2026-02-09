'use client'

import { useState, useMemo } from 'react'
import {
  Plus,
  Search,
  X,
  Car,
  Palette,
  Gauge,
  Hash,
  Calendar,
  DollarSign,
  Tag,
  Filter,
} from 'lucide-react'
import { useApp } from '@/lib/store'
import { formatCurrency, generateId, cn } from '@/lib/utils'
import { Car as CarType, CarStatus } from '@/lib/types'

const statusConfig: Record<CarStatus, { label: string; color: string; dot: string }> = {
  available: { label: 'Available', color: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  reserved: { label: 'Reserved', color: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  sold: { label: 'Sold', color: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' },
}

const filterOptions: { value: string; label: string }[] = [
  { value: 'all', label: 'All Vehicles' },
  { value: 'available', label: 'Available' },
  { value: 'reserved', label: 'Reserved' },
  { value: 'sold', label: 'Sold' },
]

export default function InventoryPage() {
  const { state, addCar } = useApp()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)

  const [formData, setFormData] = useState({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    price: 0,
    vin: '',
    color: '',
    mileage: 0,
  })

  const cars = useMemo(() => {
    return state.cars.filter((car) => {
      const matchesSearch =
        search === '' ||
        `${car.make} ${car.model} ${car.vin} ${car.color}`
          .toLowerCase()
          .includes(search.toLowerCase())
      const matchesFilter = statusFilter === 'all' || car.status === statusFilter
      return matchesSearch && matchesFilter
    })
  }, [state.cars, search, statusFilter])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const newCar: CarType = {
      id: `car-${generateId()}`,
      make: formData.make,
      model: formData.model,
      year: formData.year,
      price: formData.price,
      vin: formData.vin,
      color: formData.color,
      mileage: formData.mileage,
      images: [],
      status: 'available',
      dealershipId: state.currentUser?.id || '',
      createdAt: new Date().toISOString(),
    }
    addCar(newCar)
    setShowModal(false)
    setFormData({
      make: '',
      model: '',
      year: new Date().getFullYear(),
      price: 0,
      vin: '',
      color: '',
      mileage: 0,
    })
  }

  const availableCount = state.cars.filter((c) => c.status === 'available').length
  const reservedCount = state.cars.filter((c) => c.status === 'reserved').length
  const soldCount = state.cars.filter((c) => c.status === 'sold').length

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Vehicle Inventory</h1>
          <p className="mt-1 text-sm text-slate-500">
            {state.cars.length} vehicles &middot; {availableCount} available &middot;{' '}
            {reservedCount} reserved &middot; {soldCount} sold
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-all hover:shadow-xl hover:shadow-brand-500/30 hover:-translate-y-0.5"
        >
          <Plus size={18} />
          Add Vehicle
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by make, model, VIN, or color..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 shadow-soft transition-all placeholder:text-slate-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-100"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-slate-400" />
          {filterOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setStatusFilter(option.value)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                statusFilter === option.value
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cars Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {cars.map((car) => {
          const status = statusConfig[car.status]
          return (
            <div
              key={car.id}
              className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-glow"
            >
              {/* Car Image Placeholder */}
              <div className="relative h-48 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                <Car size={48} className="text-slate-300 transition-transform duration-300 group-hover:scale-110" />
                {/* Status Badge */}
                <div className="absolute top-3 right-3">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold',
                      status.color
                    )}
                  >
                    <span className={cn('h-1.5 w-1.5 rounded-full', status.dot)} />
                    {status.label}
                  </span>
                </div>
                {/* Price Tag */}
                <div className="absolute bottom-3 left-3">
                  <span className="rounded-lg bg-white/90 backdrop-blur-sm px-3 py-1.5 text-sm font-bold text-slate-800 shadow-sm">
                    {formatCurrency(car.price)}
                  </span>
                </div>
              </div>

              {/* Car Details */}
              <div className="p-5">
                <div className="mb-3">
                  <h3 className="text-lg font-bold text-slate-900">
                    {car.year} {car.make} {car.model}
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Palette size={14} className="text-slate-400" />
                    <span>{car.color}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Gauge size={14} className="text-slate-400" />
                    <span>{car.mileage.toLocaleString()} km</span>
                  </div>
                  <div className="col-span-2 flex items-center gap-2 text-xs text-slate-500">
                    <Hash size={14} className="text-slate-400" />
                    <span className="font-mono">{car.vin}</span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {cars.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 mb-4">
            <Car size={28} className="text-slate-400" />
          </div>
          <p className="text-sm font-medium text-slate-600">No vehicles found</p>
          <p className="mt-1 text-xs text-slate-400">
            {search || statusFilter !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Add your first vehicle to get started'}
          </p>
        </div>
      )}

      {/* Add Vehicle Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />

          {/* Modal */}
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-8 shadow-2xl mx-4 animate-fade-in">
            {/* Close Button */}
            <button
              onClick={() => setShowModal(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            >
              <X size={20} />
            </button>

            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900">Add New Vehicle</h2>
              <p className="mt-1 text-sm text-slate-500">Fill in the vehicle details below</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Make */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Make</label>
                  <div className="relative">
                    <Car size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={formData.make}
                      onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                      placeholder="e.g. Toyota"
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-100"
                    />
                  </div>
                </div>

                {/* Model */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Model</label>
                  <input
                    type="text"
                    required
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    placeholder="e.g. Camry"
                    className="w-full rounded-lg border border-slate-200 py-2 px-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-100"
                  />
                </div>

                {/* Year */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Year</label>
                  <div className="relative">
                    <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="number"
                      required
                      value={formData.year}
                      onChange={(e) =>
                        setFormData({ ...formData, year: parseInt(e.target.value) || 0 })
                      }
                      min={2000}
                      max={2030}
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-700 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-100"
                    />
                  </div>
                </div>

                {/* Price */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Price (SAR)
                  </label>
                  <div className="relative">
                    <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="number"
                      required
                      value={formData.price || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, price: parseInt(e.target.value) || 0 })
                      }
                      min={0}
                      placeholder="0"
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-100"
                    />
                  </div>
                </div>

                {/* VIN */}
                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">VIN</label>
                  <div className="relative">
                    <Hash size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={formData.vin}
                      onChange={(e) => setFormData({ ...formData, vin: e.target.value })}
                      placeholder="Vehicle Identification Number"
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm font-mono text-slate-700 placeholder:text-slate-400 placeholder:font-sans focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-100"
                    />
                  </div>
                </div>

                {/* Color */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Color</label>
                  <div className="relative">
                    <Palette size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      placeholder="e.g. Pearl White"
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-100"
                    />
                  </div>
                </div>

                {/* Mileage */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Mileage (km)
                  </label>
                  <div className="relative">
                    <Gauge size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="number"
                      required
                      value={formData.mileage || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, mileage: parseInt(e.target.value) || 0 })
                      }
                      min={0}
                      placeholder="0"
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-100"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-all hover:shadow-xl hover:-translate-y-0.5"
                >
                  Add Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
