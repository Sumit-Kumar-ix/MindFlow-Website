import React, { useState, useRef, useEffect } from 'react'
import { useLocalStorage } from '@/hooks/use-local-storage'
import { useTheme } from '@/components/ui/theme-provider'
import { playCompletionSound } from '@/lib/audio'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'

interface Task {
  id: number
  title: string
  date?: string
  priority: 'low' | 'medium' | 'high'
  category: 'personal' | 'work' | 'health' | 'shopping' | 'other'
  completed: boolean
  createdAt: string
}

export default function Home() {
  const [tasks, setTasks] = useLocalStorage<Task[]>('mindflow-tasks', [])
  const [soundEnabled, setSoundEnabled] = useLocalStorage('mindflow-sound', true)
  const [currentTab, setCurrentTab] = useState('home')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showSettingsModal, setShowSettingsModal] = useState(false)
  const [showCelebration, setShowCelebration] = useState(false)
  const { theme, setTheme } = useTheme()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // EMI Calculator state
  const [emiData, setEmiData] = useState({
    loanAmount: '',
    interestRate: '',
    tenure: ''
  })
  const [emiResult, setEmiResult] = useState<{
    emi: number;
    totalAmount: number;
    totalInterest: number;
  } | null>(null)

  const [newTask, setNewTask] = useState<{
    title: string;
    date: string;
    priority: 'low' | 'medium' | 'high';
    category: 'personal' | 'work' | 'health' | 'shopping' | 'other';
  }>({
    title: '',
    date: '',
    priority: 'medium',
    category: 'personal'
  })

  const addTask = () => {
    if (!newTask.title.trim()) return

    const task: Task = {
      id: Date.now(),
      title: newTask.title,
      date: newTask.date,
      priority: newTask.priority,
      category: newTask.category,
      completed: false,
      createdAt: new Date().toISOString()
    }

    setTasks(prev => [task, ...prev])
    setNewTask({
      title: '',
      date: '',
      priority: 'medium',
      category: 'personal'
    })
    setShowAddModal(false)
  }

  const toggleTask = (taskId: number) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        const updatedTask = { ...task, completed: !task.completed }
        if (updatedTask.completed) {
          triggerCelebration()
        }
        return updatedTask
      }
      return task
    }))
  }

  const deleteTask = (taskId: number) => {
    setTasks(prev => prev.filter(task => task.id !== taskId))
  }

  const resetAllTasks = () => {
    if (window.confirm('Are you sure you want to delete all tasks? This action cannot be undone.')) {
      setTasks([])
      setShowSettingsModal(false)
    }
  }

  // EMI Calculator functions
  const calculateEMI = () => {
    const principal = parseFloat(emiData.loanAmount)
    const rate = parseFloat(emiData.interestRate) / 100 / 12
    const time = parseFloat(emiData.tenure) * 12

    if (principal && rate && time) {
      const emi = (principal * rate * Math.pow(1 + rate, time)) / (Math.pow(1 + rate, time) - 1)
      const totalAmount = emi * time
      const totalInterest = totalAmount - principal

      setEmiResult({
        emi: Math.round(emi),
        totalAmount: Math.round(totalAmount),
        totalInterest: Math.round(totalInterest)
      })
    }
  }

  const resetEMI = () => {
    setEmiData({
      loanAmount: '',
      interestRate: '',
      tenure: ''
    })
    setEmiResult(null)
  }

  const triggerCelebration = () => {
    if (soundEnabled) {
      playCompletionSound()
    }
    setShowCelebration(true)
    createConfetti()
    setTimeout(() => setShowCelebration(false), 3000)
  }

  const createConfetti = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const confettiPieces: Array<{
      x: number
      y: number
      vx: number
      vy: number
      color: string
      size: number
      rotation: number
      rotationSpeed: number
      shape: 'circle' | 'square' | 'triangle' | 'star'
      opacity: number
      life: number
      maxLife: number
    }> = []

    const colors = [
      '#FF1493', '#00BFFF', '#FFD700', '#FF69B4', 
      '#00FF7F', '#FF4500', '#9932CC', '#00CED1',
      '#FFA500', '#32CD32', '#FF6347', '#1E90FF',
      '#FF91A4', '#98FB98', '#F0E68C', '#DDA0DD'
    ]
    
    const shapes = ['circle', 'square', 'triangle', 'star'] as const

    // Create multiple bursts from different positions
    const createBurst = (centerX: number, centerY: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5
        const velocity = Math.random() * 8 + 4
        const life = Math.random() * 60 + 60
        
        confettiPieces.push({
          x: centerX + Math.random() * 100 - 50,
          y: centerY + Math.random() * 50 - 25,
          vx: Math.cos(angle) * velocity + (Math.random() - 0.5) * 4,
          vy: Math.sin(angle) * velocity - Math.random() * 2,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: Math.random() * 6 + 3,
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 15,
          shape: shapes[Math.floor(Math.random() * shapes.length)],
          opacity: 1,
          life: life,
          maxLife: life
        })
      }
    }

    // Create epic multi-stage explosion
    createBurst(canvas.width * 0.5, canvas.height * 0.3, 40)
    setTimeout(() => createBurst(canvas.width * 0.2, canvas.height * 0.5, 30), 200)
    setTimeout(() => createBurst(canvas.width * 0.8, canvas.height * 0.5, 30), 400)
    setTimeout(() => createBurst(canvas.width * 0.5, canvas.height * 0.6, 35), 600)
    setTimeout(() => createBurst(canvas.width * 0.1, canvas.height * 0.2, 20), 800)
    setTimeout(() => createBurst(canvas.width * 0.9, canvas.height * 0.2, 20), 1000)

    const drawShape = (ctx: CanvasRenderingContext2D, piece: any) => {
      ctx.save()
      ctx.translate(piece.x, piece.y)
      ctx.rotate(piece.rotation * Math.PI / 180)
      ctx.globalAlpha = piece.opacity
      ctx.fillStyle = piece.color

      switch (piece.shape) {
        case 'circle':
          ctx.beginPath()
          ctx.arc(0, 0, piece.size, 0, Math.PI * 2)
          ctx.fill()
          break
        case 'square':
          ctx.fillRect(-piece.size/2, -piece.size/2, piece.size, piece.size)
          break
        case 'triangle':
          ctx.beginPath()
          ctx.moveTo(0, -piece.size)
          ctx.lineTo(-piece.size, piece.size)
          ctx.lineTo(piece.size, piece.size)
          ctx.closePath()
          ctx.fill()
          break
        case 'star':
          ctx.beginPath()
          for (let i = 0; i < 5; i++) {
            const angle = (i * Math.PI * 2) / 5
            const x = Math.cos(angle) * piece.size
            const y = Math.sin(angle) * piece.size
            if (i === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.closePath()
          ctx.fill()
          break
      }
      ctx.restore()
    }

    const animateConfetti = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      confettiPieces.forEach((piece, index) => {
        // Update physics
        piece.x += piece.vx
        piece.y += piece.vy
        piece.rotation += piece.rotationSpeed
        piece.vy += 0.15 // gravity
        piece.vx *= 0.99 // air resistance
        piece.life--

        // Fade out effect
        piece.opacity = piece.life / piece.maxLife

        // Draw the piece
        drawShape(ctx, piece)

        // Remove dead pieces
        if (piece.life <= 0 || piece.y > canvas.height + 50) {
          confettiPieces.splice(index, 1)
        }
      })

      if (confettiPieces.length > 0) {
        requestAnimationFrame(animateConfetti)
      }
    }

    animateConfetti()
  }

  const completedCount = tasks.filter(t => t.completed).length
  const totalCount = tasks.length
  const progressPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const getCategoryColor = (category: string) => {
    const colors = {
      personal: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      work: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      health: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      shopping: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      other: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
    return colors[category as keyof typeof colors] || colors.other
  }

  const getPriorityColor = (priority: string) => {
    const colors = {
      low: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
      medium: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      high: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    }
    return colors[priority as keyof typeof colors] || colors.medium
  }

  const getTopBarTitle = () => {
    switch (currentTab) {
      case 'emi':
        return 'MindFlow - Your EMI Calculator Partner'
      case 'progress':
        return 'MindFlow - Your To Do Progress'
      default:
        return 'MindFlow – Your To Do List Partner'
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Top Bar */}
      <header className="fixed top-0 left-0 right-0 z-40 mindflow-gradient shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-white font-bold text-lg md:text-xl" data-testid="app-title">
            {getTopBarTitle()}
          </h1>
          <div className="flex items-center space-x-3">
            <div
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className={`theme-toggle ${theme === 'dark' ? 'dark' : ''}`}
              data-testid="button-theme-toggle"
            >
              <div className="theme-toggle-thumb">
                <span className="theme-toggle-icon sun-icon">🌞</span>
                <span className="theme-toggle-icon moon-icon">🌛</span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowSettingsModal(true)}
              className="text-white hover:text-gray-200 transition-colors"
              data-testid="button-settings"
            >
              <i className="fas fa-cog text-lg"></i>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-20 pb-20 px-4 min-h-screen">
        <div className="max-w-2xl mx-auto">
          {currentTab === 'home' && (
            <>
              {/* Welcome Section */}
              <div className="mb-6 animate-slide-up">
                <h2 className="text-2xl md:text-3xl font-semibold text-gray-800 dark:text-white mb-2" data-testid="text-welcome">
                  Welcome back!
                </h2>
                <p className="text-gray-600 dark:text-gray-300">Let's organize your day and achieve your goals.</p>
              </div>

              {/* Progress Card */}
              <Card className="mb-6 animate-slide-up">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Today's Progress</h3>
                    <span className="text-sm text-gray-600 dark:text-gray-300" data-testid="text-progress">
                      {completedCount} of {totalCount} tasks
                    </span>
                  </div>
                  <Progress value={progressPercentage} className="mb-4" />
                  <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
                    <span>Keep going! 💪</span>
                    <span data-testid="text-completion-rate">{progressPercentage}%</span>
                  </div>
                </CardContent>
              </Card>

              {/* Task List */}
              {tasks.length === 0 ? (
                <div className="text-center py-12 animate-slide-up" data-testid="empty-state">
                  <div className="text-6xl mb-4">📝</div>
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">No tasks yet</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-6">Add your first task to get started!</p>
                  <Button
                    onClick={() => setShowAddModal(true)}
                    className="mindflow-gradient text-white hover:shadow-lg transition-all transform hover:scale-105"
                    data-testid="button-add-first-task"
                  >
                    <i className="fas fa-plus mr-2"></i>Add Your First Task
                  </Button>
                </div>
              ) : (
                <div className="space-y-4" data-testid="task-list">
                  {tasks.map(task => (
                    <Card key={task.id} className={`animate-slide-up transition-all hover:shadow-xl ${task.completed ? 'opacity-60' : ''}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-4">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => toggleTask(task.id)}
                            className={`mt-1 w-6 h-6 rounded-full border-2 ${
                              task.completed 
                                ? 'bg-green-500 border-green-500 text-white' 
                                : 'border-gray-300 dark:border-gray-600'
                            } transition-all hover:scale-110`}
                            data-testid={`button-toggle-task-${task.id}`}
                          >
                            {task.completed && <i className="fas fa-check text-xs"></i>}
                          </Button>
                          <div className="flex-1 min-w-0">
                            <h3 className={`font-medium text-gray-800 dark:text-white ${task.completed ? 'line-through' : ''}`} data-testid={`text-task-title-${task.id}`}>
                              {task.title}
                            </h3>
                            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600 dark:text-gray-300">
                              {task.date && (
                                <span className="flex items-center" data-testid={`text-task-date-${task.id}`}>
                                  <i className="fas fa-calendar-alt mr-1"></i>
                                  {new Date(task.date).toLocaleDateString()}
                                </span>
                              )}
                              <span className={`px-2 py-1 rounded-full text-xs ${getCategoryColor(task.category)}`} data-testid={`text-task-category-${task.id}`}>
                                {task.category}
                              </span>
                              <span className={`px-2 py-1 rounded-full text-xs ${getPriorityColor(task.priority)}`} data-testid={`text-task-priority-${task.id}`}>
                                {task.priority}
                              </span>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteTask(task.id)}
                            className="text-red-500 hover:text-red-700 transition-colors"
                            data-testid={`button-delete-task-${task.id}`}
                          >
                            <i className="fas fa-trash text-sm"></i>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}

          {currentTab === 'emi' && (
            <div className="animate-slide-up">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">EMI Calculator</h2>
                <p className="text-gray-600 dark:text-gray-300">Calculate your loan EMI easily</p>
              </div>

              <Card className="mb-6">
                <CardContent className="p-6">
                  <div className="space-y-6">
                    <div>
                      <Label htmlFor="loan-amount">Loan Amount (₹)</Label>
                      <Input
                        id="loan-amount"
                        type="number"
                        placeholder="Enter loan amount"
                        value={emiData.loanAmount}
                        onChange={(e) => setEmiData(prev => ({ ...prev, loanAmount: e.target.value }))}
                        className="mt-2 text-lg"
                        data-testid="input-loan-amount"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="interest-rate">Interest Rate (% per annum)</Label>
                        <Input
                          id="interest-rate"
                          type="number"
                          step="0.1"
                          placeholder="e.g., 8.5"
                          value={emiData.interestRate}
                          onChange={(e) => setEmiData(prev => ({ ...prev, interestRate: e.target.value }))}
                          className="mt-2"
                          data-testid="input-interest-rate"
                        />
                      </div>
                      <div>
                        <Label htmlFor="tenure">Loan Tenure (Years)</Label>
                        <Input
                          id="tenure"
                          type="number"
                          placeholder="e.g., 20"
                          value={emiData.tenure}
                          onChange={(e) => setEmiData(prev => ({ ...prev, tenure: e.target.value }))}
                          className="mt-2"
                          data-testid="input-tenure"
                        />
                      </div>
                    </div>

                    <div className="flex space-x-4">
                      <Button
                        onClick={calculateEMI}
                        className="flex-1 mindflow-gradient text-white hover:shadow-lg transition-all transform hover:scale-105"
                        data-testid="button-calculate-emi"
                      >
                        <i className="fas fa-calculator mr-2"></i>Calculate EMI
                      </Button>
                      <Button
                        onClick={resetEMI}
                        variant="outline"
                        className="flex-1"
                        data-testid="button-reset-emi"
                      >
                        <i className="fas fa-undo mr-2"></i>Reset
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {emiResult && (
                <Card className="animate-scale-up">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4 text-center">EMI Calculation Results</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                        <div className="text-2xl font-bold text-blue-600" data-testid="text-monthly-emi">₹{emiResult.emi.toLocaleString()}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Monthly EMI</div>
                      </div>
                      <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                        <div className="text-2xl font-bold text-green-600" data-testid="text-total-amount">₹{emiResult.totalAmount.toLocaleString()}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Total Payment</div>
                      </div>
                      <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
                        <div className="text-2xl font-bold text-orange-600" data-testid="text-total-interest">₹{emiResult.totalInterest.toLocaleString()}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-300">Total Interest</div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-blue-100 to-green-100 dark:from-blue-900/30 dark:to-green-900/30 rounded-xl p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Principal Amount</span>
                        <span className="text-sm font-bold text-gray-800 dark:text-white">₹{parseInt(emiData.loanAmount).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Interest Amount</span>
                        <span className="text-sm font-bold text-gray-800 dark:text-white">₹{emiResult.totalInterest.toLocaleString()}</span>
                      </div>
                      <div className="mt-4">
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-green-500 h-4 rounded-full transition-all"
                            style={{ width: `${(parseInt(emiData.loanAmount) / emiResult.totalAmount) * 100}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mt-1">
                          <span>Principal</span>
                          <span>Interest</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {currentTab === 'progress' && (
            <div className="animate-slide-up">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2" data-testid="text-progress-title">Your Progress</h2>
                <p className="text-gray-600 dark:text-gray-300">Track your productivity journey</p>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600" data-testid="text-total-tasks">{totalCount}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">Total Tasks</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-green-500" data-testid="text-completed-tasks">{completedCount}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">Completed</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-orange-500" data-testid="text-pending-tasks">{totalCount - completedCount}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">Pending</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-purple-500" data-testid="text-productivity-score">{progressPercentage}%</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">Productivity</div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Weekly Overview</h3>
                  <div className="h-48 bg-gradient-to-t from-blue-100 to-orange-100 dark:from-blue-900 dark:to-orange-900 rounded-xl flex items-end justify-center">
                    <p className="text-gray-600 dark:text-gray-300 mb-16">Chart visualization would go here 📊</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>

      {/* Floating Add Button */}
      <Button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-24 right-6 mindflow-accent-gradient text-white w-14 h-14 rounded-full shadow-lg hover:shadow-xl transition-all transform hover:scale-110 animate-bounce-gentle"
        data-testid="button-floating-add"
      >
        <i className="fas fa-plus text-lg"></i>
      </Button>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 shadow-lg border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-lg mx-auto flex items-center justify-around py-2">
          {[
            { id: 'home', icon: 'fas fa-home', label: 'Home' },
            { id: 'emi', icon: 'fas fa-calculator', label: 'EMI' },
            { id: 'progress', icon: 'fas fa-chart-line', label: 'Progress' },
            { id: 'settings', icon: 'fas fa-cog', label: 'Settings' }
          ].map(item => (
            <Button
              key={item.id}
              variant="ghost"
              onClick={() => {
                if (item.id === 'settings') {
                  setShowSettingsModal(true)
                } else {
                  setCurrentTab(item.id)
                }
              }}
              className={`flex flex-col items-center py-2 px-4 ${
                currentTab === item.id ? 'text-blue-600' : 'text-gray-500 dark:text-gray-400'
              }`}
              data-testid={`button-nav-${item.id}`}
            >
              <i className={`${item.icon} text-xl mb-1`}></i>
              <span className="text-xs font-medium">{item.label}</span>
            </Button>
          ))}
        </div>
      </nav>

      {/* Add Task Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="w-full max-w-md animate-scale-up" data-testid="modal-add-task">
          <DialogHeader>
            <DialogTitle>Add New Task</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Task Title</Label>
              <Input
                id="title"
                value={newTask.title}
                onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                placeholder="What needs to be done?"
                className="mt-2"
                data-testid="input-task-title"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date">Due Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={newTask.date}
                  onChange={(e) => setNewTask(prev => ({ ...prev, date: e.target.value }))}
                  className="mt-2"
                  data-testid="input-task-date"
                />
              </div>
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select value={newTask.priority} onValueChange={(value: 'low' | 'medium' | 'high') => setNewTask(prev => ({ ...prev, priority: value }))}>
                  <SelectTrigger className="mt-2" data-testid="select-task-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={newTask.category} onValueChange={(value: 'personal' | 'work' | 'health' | 'shopping' | 'other') => setNewTask(prev => ({ ...prev, category: value }))}>
                <SelectTrigger className="mt-2" data-testid="select-task-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">Personal</SelectItem>
                  <SelectItem value="work">Work</SelectItem>
                  <SelectItem value="health">Health</SelectItem>
                  <SelectItem value="shopping">Shopping</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex space-x-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowAddModal(false)}
                className="flex-1"
                data-testid="button-cancel-task"
              >
                Cancel
              </Button>
              <Button
                onClick={addTask}
                className="flex-1 mindflow-gradient text-white hover:shadow-lg transition-all transform hover:scale-105"
                data-testid="button-submit-task"
              >
                Add Task
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Settings Modal */}
      <Dialog open={showSettingsModal} onOpenChange={setShowSettingsModal}>
        <DialogContent className="w-full max-w-md animate-scale-up" data-testid="modal-settings">
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-800 dark:text-white">Sound Effects</h4>
                <p className="text-sm text-gray-600 dark:text-gray-300">Play sounds when completing tasks</p>
              </div>
              <Switch
                checked={soundEnabled}
                onCheckedChange={setSoundEnabled}
                data-testid="switch-sound"
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-800 dark:text-white">Dark Mode</h4>
                <p className="text-sm text-gray-600 dark:text-gray-300">Switch between light and dark themes</p>
              </div>
              <Switch
                checked={theme === 'dark'}
                onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                data-testid="switch-dark-mode"
              />
            </div>
            <hr className="border-gray-200 dark:border-gray-700" />
            
            {/* About Us Section */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">About MindFlow</h3>
              <div className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
                <p>
                  MindFlow is your personal productivity partner designed to help you organize tasks, 
                  calculate EMI, and achieve your goals with beautiful animations and celebrations.
                </p>
                <p>
                  Built with modern web technologies including React, TypeScript, and Tailwind CSS 
                  for a smooth, responsive experience across all devices.
                </p>
                <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                  <span>Version 1.0.0</span>
                  <span>•</span>
                  <span>Made with ❤️ for productivity enthusiasts</span>
                </div>
              </div>
            </div>

            <hr className="border-gray-200 dark:border-gray-700" />

            {/* Privacy Policy Section */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Privacy Policy</h3>
              <div className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
                <p>
                  <strong>Data Storage:</strong> All your tasks and settings are stored locally 
                  in your browser's storage. We don't collect or store any personal data on our servers.
                </p>
                <p>
                  <strong>No Tracking:</strong> MindFlow doesn't use cookies, analytics, or any 
                  tracking technologies. Your privacy is completely protected.
                </p>
                <p>
                  <strong>Offline First:</strong> Your data stays on your device and works 
                  completely offline. No internet connection required after initial load.
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Last updated: August 2025
                </p>
              </div>
            </div>

            <hr className="border-gray-200 dark:border-gray-700" />
            
            <Button
              variant="destructive"
              onClick={resetAllTasks}
              className="w-full"
              data-testid="button-reset-tasks"
            >
              <i className="fas fa-trash mr-2"></i>Reset All Tasks
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Epic Celebration Overlay */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-purple-900/30 via-pink-900/30 to-orange-900/30 backdrop-blur-md animate-fade-in" data-testid="celebration-overlay">
          <div className="text-center animate-scale-up">
            <div className="relative mb-6">
              <div className="text-9xl animate-bounce">🎉</div>
              <div className="absolute -top-4 -right-4 text-6xl animate-spin">⭐</div>
              <div className="absolute -bottom-4 -left-4 text-5xl animate-pulse">🌟</div>
            </div>
            <div className="text-5xl font-bold bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 bg-clip-text text-transparent mb-3 drop-shadow-2xl animate-pulse">
              FANTASTIC!
            </div>
            <div className="text-2xl text-white mb-4 drop-shadow-lg animate-bounce" style={{animationDelay: '0.3s'}}>
              🎯 Mission Accomplished! 🎯
            </div>
            <div className="flex justify-center mt-6 space-x-3">
              <div className="w-4 h-4 bg-gradient-to-r from-pink-500 to-yellow-500 rounded-full animate-ping"></div>
              <div className="w-4 h-4 bg-gradient-to-r from-blue-500 to-green-500 rounded-full animate-ping" style={{animationDelay: '0.2s'}}></div>
              <div className="w-4 h-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-ping" style={{animationDelay: '0.4s'}}></div>
              <div className="w-4 h-4 bg-gradient-to-r from-green-500 to-blue-500 rounded-full animate-ping" style={{animationDelay: '0.6s'}}></div>
            </div>
            <div className="mt-4 text-lg text-yellow-300 animate-pulse">Keep the momentum going! 🚀</div>
          </div>
          <canvas
            ref={canvasRef}
            className="absolute inset-0 pointer-events-none"
            style={{ zIndex: 998 }}
          />
        </div>
      )}
    </div>
  )
}
