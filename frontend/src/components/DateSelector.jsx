import React, { useState } from 'react'
import { Calendar } from 'lucide-react'
import { formatDate } from '../utils/dateHelpers'

export const DateSelector = ({ value, onChange, disabled = false, label = 'Select Date' }) => {
  const [isFocused, setIsFocused] = useState(false)

  return (
    <div className="flex flex-col">
      <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
        <Calendar className="w-4 h-4 text-blue-600" />
        {label}
      </label>
      <div className="relative">
        <input
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          className={`w-full px-4 py-2 border rounded-lg transition-all duration-300 
            ${isFocused ? 'ring-2 ring-blue-500 border-blue-500 shadow-lg' : 'border-gray-300'} 
            ${disabled ? 'bg-gray-100 cursor-not-allowed opacity-60' : 'bg-white hover:border-blue-400'}
            focus:outline-none`}
        />
        <div className={`absolute bottom-0 left-0 h-0.5 bg-blue-600 transition-all duration-300 ${isFocused ? 'w-full' : 'w-0'}`}></div>
      </div>
    </div>
  )
}