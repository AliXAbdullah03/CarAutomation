'use client'

import { CheckCircle, AlertCircle, Clock, XCircle } from 'lucide-react'

interface StatusCardProps {
  title: string
  value: string | number
  status: 'success' | 'warning' | 'error' | 'info'
  icon?: React.ReactNode
  description?: string
  trend?: {
    value: number
    isPositive: boolean
  }
  onClick?: () => void
  clickable?: boolean
}

export default function StatusCard({ 
  title, 
  value, 
  status, 
  icon, 
  description, 
  trend,
  onClick,
  clickable = false
}: StatusCardProps) {
  const getStatusStyles = () => {
    switch (status) {
      case 'success':
        return {
          bg: 'bg-industrial-success',
          border: 'border-success-200',
          text: 'text-industrial-success',
          icon: 'text-success-600',
          iconBg: 'bg-success-100',
          valueColor: 'text-success-700'
        }
      case 'warning':
        return {
          bg: 'bg-industrial-warning',
          border: 'border-warning-200',
          text: 'text-industrial-warning',
          icon: 'text-warning-600',
          iconBg: 'bg-warning-100',
          valueColor: 'text-warning-700'
        }
      case 'error':
        return {
          bg: 'bg-industrial-error',
          border: 'border-error-200',
          text: 'text-industrial-error',
          icon: 'text-error-600',
          iconBg: 'bg-error-100',
          valueColor: 'text-error-700'
        }
      default:
        return {
          bg: 'bg-industrial-primary',
          border: 'border-primary-200',
          text: 'text-industrial-primary',
          icon: 'text-primary-600',
          iconBg: 'bg-primary-100',
          valueColor: 'text-primary-700'
        }
    }
  }

  const getStatusIcon = () => {
    if (icon) return icon
    
    switch (status) {
      case 'success':
        return <CheckCircle className="h-5 w-5" />
      case 'warning':
        return <AlertCircle className="h-5 w-5" />
      case 'error':
        return <XCircle className="h-5 w-5" />
      default:
        return <Clock className="h-5 w-5" />
    }
  }

  const styles = getStatusStyles()

  return (
    <div 
      className={`${styles.bg} ${styles.border} border rounded-xl p-responsive transition-all duration-200 ${
        clickable 
          ? 'hover:shadow-industrial-md hover:scale-[1.02] cursor-pointer touch-target' 
          : 'hover:shadow-industrial-sm'
      }`}
      onClick={clickable ? onClick : undefined}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3 min-w-0 flex-1">
          <div className={`${styles.iconBg} p-2 rounded-lg flex-shrink-0`}>
            <div className={styles.icon}>
              {getStatusIcon()}
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className={`text-responsive-sm font-medium ${styles.text} truncate`}>
              {title}
            </p>
            <p className={`text-responsive-xl font-bold ${styles.valueColor} leading-tight`}>
              {value}
            </p>
          </div>
        </div>
        {trend && (
          <div className={`text-responsive-sm font-medium flex-shrink-0 ml-2 ${
            trend.isPositive ? 'text-success-600' : 'text-error-600'
          }`}>
            <span className="hidden sm:inline">
              {trend.isPositive ? '+' : ''}{trend.value}%
            </span>
            <span className="sm:hidden">
              {trend.isPositive ? '↗' : '↘'}
            </span>
          </div>
        )}
      </div>
      {description && (
        <p className={`mt-3 text-responsive-sm ${styles.text} opacity-80 line-clamp-2`}>
          {description}
        </p>
      )}
    </div>
  )
}
