import { useEffect, useMemo, useState } from 'react'

function parseNumericValue(value) {
  const stringValue = String(value ?? '')
  const cleaned = stringValue.replace(/[^0-9.-]/g, '')
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : 0
}

function splitAffixes(value) {
  const stringValue = String(value ?? '')
  const match = stringValue.match(/^([^0-9-]*)(-?[0-9,]+(?:\.[0-9]+)?)(.*)$/)
  if (!match) {
    return { prefix: '', suffix: '', numeric: 0, decimals: 0 }
  }

  const [, prefix, numericPart, suffix] = match
  const decimals = numericPart.includes('.') ? numericPart.split('.')[1].length : 0
  return {
    prefix,
    suffix,
    numeric: parseNumericValue(numericPart),
    decimals,
  }
}

export default function AnimatedCounter({ value, duration = 1000, formatter, className = '' }) {
  const [displayValue, setDisplayValue] = useState(0)
  const meta = useMemo(() => splitAffixes(value), [value])
  const target = meta.numeric

  useEffect(() => {
    let frameId = 0
    let startTime = 0

    function animate(timestamp) {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayValue(target * eased)
      if (progress < 1) {
        frameId = window.requestAnimationFrame(animate)
      }
    }

    setDisplayValue(0)
    frameId = window.requestAnimationFrame(animate)

    return () => window.cancelAnimationFrame(frameId)
  }, [target, duration])

  const content = formatter
    ? formatter(displayValue)
    : `${meta.prefix}${displayValue.toLocaleString('en-US', {
        minimumFractionDigits: meta.decimals,
        maximumFractionDigits: meta.decimals,
      })}${meta.suffix}`

  return <span className={className}>{content}</span>
}
