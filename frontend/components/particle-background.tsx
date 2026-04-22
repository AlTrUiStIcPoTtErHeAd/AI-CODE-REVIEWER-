'use client'

import { useEffect, useMemo, useState } from 'react'
import Particles, { initParticlesEngine } from '@tsparticles/react'
import { loadSlim } from '@tsparticles/slim'
import type { ISourceOptions } from '@tsparticles/engine'

interface ParticleBackgroundProps {
  variant?: 'stars' | 'constellation' | 'floating' | 'minimal'
  className?: string
}

export function ParticleBackground({ variant = 'stars', className = '' }: ParticleBackgroundProps) {
  const [init, setInit] = useState(false)

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine)
    }).then(() => {
      setInit(true)
    })
  }, [])

  const options: ISourceOptions = useMemo(() => {
    const baseOptions: ISourceOptions = {
      fullScreen: false,
      background: {
        color: {
          value: 'transparent',
        },
      },
      fpsLimit: 60,
      detectRetina: true,
    }

    switch (variant) {
      case 'stars':
        return {
          ...baseOptions,
          particles: {
            color: {
              value: ['#22d3ee', '#14b8a6', '#818cf8', '#a78bfa'],
            },
            links: {
              enable: false,
            },
            move: {
              enable: true,
              speed: 0.3,
              direction: 'none',
              random: true,
              straight: false,
              outModes: {
                default: 'out',
              },
            },
            number: {
              value: 100,
              density: {
                enable: true,
              },
            },
            opacity: {
              value: { min: 0.1, max: 0.8 },
              animation: {
                enable: true,
                speed: 0.5,
                sync: false,
              },
            },
            shape: {
              type: 'circle',
            },
            size: {
              value: { min: 0.5, max: 2 },
            },
          },
        }

      case 'constellation':
        return {
          ...baseOptions,
          particles: {
            color: {
              value: '#22d3ee',
            },
            links: {
              color: '#22d3ee',
              distance: 150,
              enable: true,
              opacity: 0.15,
              width: 1,
            },
            move: {
              enable: true,
              speed: 0.8,
              direction: 'none',
              random: false,
              straight: false,
              outModes: {
                default: 'bounce',
              },
            },
            number: {
              value: 60,
              density: {
                enable: true,
              },
            },
            opacity: {
              value: 0.5,
            },
            shape: {
              type: 'circle',
            },
            size: {
              value: { min: 1, max: 3 },
            },
          },
          interactivity: {
            events: {
              onHover: {
                enable: true,
                mode: 'grab',
              },
            },
            modes: {
              grab: {
                distance: 200,
                links: {
                  opacity: 0.3,
                },
              },
            },
          },
        }

      case 'floating':
        return {
          ...baseOptions,
          particles: {
            color: {
              value: ['#22d3ee', '#14b8a6', '#818cf8'],
            },
            links: {
              enable: false,
            },
            move: {
              enable: true,
              speed: 1,
              direction: 'top',
              random: true,
              straight: false,
              outModes: {
                default: 'out',
              },
            },
            number: {
              value: 30,
              density: {
                enable: true,
              },
            },
            opacity: {
              value: { min: 0.1, max: 0.4 },
            },
            shape: {
              type: 'circle',
            },
            size: {
              value: { min: 2, max: 6 },
            },
          },
        }

      case 'minimal':
        return {
          ...baseOptions,
          particles: {
            color: {
              value: '#22d3ee',
            },
            links: {
              enable: false,
            },
            move: {
              enable: true,
              speed: 0.2,
              direction: 'none',
              random: true,
              straight: false,
              outModes: {
                default: 'out',
              },
            },
            number: {
              value: 40,
              density: {
                enable: true,
              },
            },
            opacity: {
              value: { min: 0.1, max: 0.5 },
            },
            shape: {
              type: 'circle',
            },
            size: {
              value: { min: 0.5, max: 1.5 },
            },
          },
        }

      default:
        return baseOptions
    }
  }, [variant])

  if (!init) {
    return null
  }

  return (
    <Particles
      className={`absolute inset-0 -z-10 ${className}`}
      options={options}
    />
  )
}
