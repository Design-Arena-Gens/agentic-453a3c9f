import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Play, Pause, Plus, Trash2, Settings, Zap, GitBranch, Clock, CheckCircle, XCircle, Workflow, Database, Mail, Globe, FileText, Code } from 'lucide-react'
import './App.css'

interface WorkflowNode {
  id: string
  type: string
  name: string
  icon: typeof Mail
  position: { x: number; y: number }
  connected: string[]
}

interface Workflow {
  id: string
  name: string
  status: 'active' | 'inactive' | 'error'
  nodes: WorkflowNode[]
  executions: number
  lastRun?: Date
}

const nodeTypes = [
  { type: 'trigger', name: 'Webhook', icon: Zap },
  { type: 'action', name: 'HTTP Request', icon: Globe },
  { type: 'action', name: 'Send Email', icon: Mail },
  { type: 'data', name: 'Database', icon: Database },
  { type: 'logic', name: 'IF Condition', icon: GitBranch },
  { type: 'transform', name: 'Code', icon: Code },
  { type: 'action', name: 'Write File', icon: FileText },
]

function App() {
  const [workflows, setWorkflows] = useState<Workflow[]>([
    {
      id: '1',
      name: 'User Registration Flow',
      status: 'active',
      executions: 1234,
      lastRun: new Date(),
      nodes: [
        { id: 'n1', type: 'trigger', name: 'Webhook', icon: Zap, position: { x: 0, y: 0 }, connected: ['n2'] },
        { id: 'n2', type: 'action', name: 'Send Email', icon: Mail, position: { x: 1, y: 0 }, connected: ['n3'] },
        { id: 'n3', type: 'data', name: 'Database', icon: Database, position: { x: 2, y: 0 }, connected: [] },
      ]
    },
    {
      id: '2',
      name: 'API Data Sync',
      status: 'active',
      executions: 856,
      lastRun: new Date(Date.now() - 3600000),
      nodes: [
        { id: 'n1', type: 'trigger', name: 'Webhook', icon: Zap, position: { x: 0, y: 0 }, connected: ['n2'] },
        { id: 'n2', type: 'action', name: 'HTTP Request', icon: Globe, position: { x: 1, y: 0 }, connected: ['n3'] },
        { id: 'n3', type: 'logic', name: 'IF Condition', icon: GitBranch, position: { x: 2, y: 0 }, connected: ['n4', 'n5'] },
        { id: 'n4', type: 'data', name: 'Database', icon: Database, position: { x: 3, y: -1 }, connected: [] },
        { id: 'n5', type: 'action', name: 'Send Email', icon: Mail, position: { x: 3, y: 1 }, connected: [] },
      ]
    },
    {
      id: '3',
      name: 'File Processing',
      status: 'inactive',
      executions: 45,
      lastRun: new Date(Date.now() - 86400000),
      nodes: [
        { id: 'n1', type: 'trigger', name: 'Webhook', icon: Zap, position: { x: 0, y: 0 }, connected: ['n2'] },
        { id: 'n2', type: 'transform', name: 'Code', icon: Code, position: { x: 1, y: 0 }, connected: ['n3'] },
        { id: 'n3', type: 'action', name: 'Write File', icon: FileText, position: { x: 2, y: 0 }, connected: [] },
      ]
    }
  ])

  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(workflows[0])
  const [newWorkflowName, setNewWorkflowName] = useState('')
  const [connectionUrl, setConnectionUrl] = useState('https://n8n.example.com')
  const [apiKey, setApiKey] = useState('')
  const [isConnected, setIsConnected] = useState(false)

  const createWorkflow = () => {
    if (newWorkflowName.trim()) {
      const newWorkflow: Workflow = {
        id: Date.now().toString(),
        name: newWorkflowName,
        status: 'inactive',
        executions: 0,
        nodes: []
      }
      setWorkflows([...workflows, newWorkflow])
      setNewWorkflowName('')
      setSelectedWorkflow(newWorkflow)
    }
  }

  const deleteWorkflow = (id: string) => {
    setWorkflows(workflows.filter(w => w.id !== id))
    if (selectedWorkflow?.id === id) {
      setSelectedWorkflow(workflows[0] || null)
    }
  }

  const toggleWorkflowStatus = (id: string) => {
    setWorkflows(workflows.map(w => 
      w.id === id ? { ...w, status: w.status === 'active' ? 'inactive' : 'active' } as Workflow : w
    ))
  }

  const executeWorkflow = (id: string) => {
    setWorkflows(workflows.map(w => 
      w.id === id ? { ...w, executions: w.executions + 1, lastRun: new Date() } : w
    ))
  }

  const addNodeToWorkflow = (nodeType: typeof nodeTypes[0]) => {
    if (!selectedWorkflow) return
    
    const newNode: WorkflowNode = {
      id: `n${selectedWorkflow.nodes.length + 1}`,
      type: nodeType.type,
      name: nodeType.name,
      icon: nodeType.icon,
      position: { x: selectedWorkflow.nodes.length, y: 0 },
      connected: []
    }

    const updatedWorkflow = {
      ...selectedWorkflow,
      nodes: [...selectedWorkflow.nodes, newNode]
    }

    setWorkflows(workflows.map(w => w.id === selectedWorkflow.id ? updatedWorkflow : w))
    setSelectedWorkflow(updatedWorkflow)
  }

  const connectToN8n = () => {
    if (connectionUrl && apiKey) {
      setIsConnected(true)
    }
  }

  const getStatusBadge = (status: Workflow['status']) => {
    const config = {
      active: { icon: CheckCircle, text: 'Active', className: 'bg-green-500' },
      inactive: { icon: Pause, text: 'Inactive', className: 'bg-gray-500' },
      error: { icon: XCircle, text: 'Error', className: 'bg-red-500' }
    }
    const { icon: Icon, text, className } = config[status]
    return (
      <Badge className={className}>
        <Icon className="w-3 h-3 mr-1" />
        {text}
      </Badge>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Workflow className="w-8 h-8 text-purple-600" />
              <h1 className="text-2xl font-bold text-gray-900">n8n Mix Integration</h1>
            </div>
            <div className="flex items-center gap-3">
              {isConnected ? (
                <Badge className="bg-green-500">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Connected
                </Badge>
              ) : (
                <Badge className="bg-yellow-500">
                  <XCircle className="w-3 h-3 mr-1" />
                  Disconnected
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <Tabs defaultValue="workflows" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="workflows">Workflows</TabsTrigger>
            <TabsTrigger value="editor">Editor</TabsTrigger>
            <TabsTrigger value="executions">Executions</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="workflows" className="space-y-6">
            <div className="flex gap-4">
              <Input
                placeholder="New workflow name..."
                value={newWorkflowName}
                onChange={(e) => setNewWorkflowName(e.target.value)}
                className="flex-1"
              />
              <Button onClick={createWorkflow} className="bg-purple-600 hover:bg-purple-700">
                <Plus className="w-4 h-4 mr-2" />
                Create Workflow
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {workflows.map((workflow) => (
                <Card key={workflow.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{workflow.name}</CardTitle>
                        <CardDescription>
                          {workflow.nodes.length} nodes • {workflow.executions} executions
                        </CardDescription>
                      </div>
                      {getStatusBadge(workflow.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {workflow.lastRun && (
                        <div className="flex items-center text-sm text-gray-600">
                          <Clock className="w-4 h-4 mr-2" />
                          Last run: {workflow.lastRun.toLocaleString()}
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedWorkflow(workflow)}
                          className="flex-1"
                        >
                          <Settings className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleWorkflowStatus(workflow.id)}
                          className="flex-1"
                        >
                          {workflow.status === 'active' ? (
                            <><Pause className="w-3 h-3 mr-1" />Pause</>
                          ) : (
                            <><Play className="w-3 h-3 mr-1" />Start</>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => executeWorkflow(workflow.id)}
                        >
                          <Play className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteWorkflow(workflow.id)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="editor" className="space-y-6">
            {selectedWorkflow ? (
              <div className="grid gap-6 lg:grid-cols-4">
                <Card className="lg:col-span-1">
                  <CardHeader>
                    <CardTitle>Add Nodes</CardTitle>
                    <CardDescription>Click to add to workflow</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-96">
                      <div className="space-y-2">
                        {nodeTypes.map((nodeType) => {
                          const Icon = nodeType.icon
                          return (
                            <Button
                              key={nodeType.name}
                              variant="outline"
                              className="w-full justify-start"
                              onClick={() => addNodeToWorkflow(nodeType)}
                            >
                              <Icon className="w-4 h-4 mr-2" />
                              {nodeType.name}
                            </Button>
                          )
                        })}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-3">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{selectedWorkflow.name}</CardTitle>
                        <CardDescription>Workflow Editor</CardDescription>
                      </div>
                      {getStatusBadge(selectedWorkflow.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="min-h-96 border-2 border-dashed rounded-lg p-6 bg-slate-50">
                      {selectedWorkflow.nodes.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                          <Workflow className="w-16 h-16 text-gray-400 mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No nodes yet</h3>
                          <p className="text-gray-600">Add nodes from the left panel to build your workflow</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="flex flex-wrap gap-4">
                            {selectedWorkflow.nodes.map((node, idx) => {
                              const Icon = node.icon
                              return (
                                <div key={node.id} className="flex items-center">
                                  <Card className="w-48">
                                    <CardHeader className="p-4">
                                      <div className="flex items-center gap-2">
                                        <div className="p-2 bg-purple-100 rounded-lg">
                                          <Icon className="w-5 h-5 text-purple-600" />
                                        </div>
                                        <div className="flex-1">
                                          <h4 className="font-medium text-sm">{node.name}</h4>
                                          <p className="text-xs text-gray-500">{node.type}</p>
                                        </div>
                                      </div>
                                    </CardHeader>
                                  </Card>
                                  {idx < selectedWorkflow.nodes.length - 1 && (
                                    <div className="mx-2 text-gray-400">→</div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                          <Separator />
                          <div className="flex gap-2">
                            <Button
                              onClick={() => toggleWorkflowStatus(selectedWorkflow.id)}
                              className="bg-purple-600 hover:bg-purple-700"
                            >
                              {selectedWorkflow.status === 'active' ? (
                                <><Pause className="w-4 h-4 mr-2" />Pause Workflow</>
                              ) : (
                                <><Play className="w-4 h-4 mr-2" />Activate Workflow</>
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => executeWorkflow(selectedWorkflow.id)}
                            >
                              <Play className="w-4 h-4 mr-2" />
                              Test Execution
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Alert>
                <AlertDescription>Select a workflow from the Workflows tab to edit</AlertDescription>
              </Alert>
            )}
          </TabsContent>

          <TabsContent value="executions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Execution History</CardTitle>
                <CardDescription>Recent workflow executions</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-3">
                    {workflows.flatMap(workflow => 
                      Array.from({ length: Math.min(workflow.executions, 5) }, (_, i) => ({
                        workflow: workflow.name,
                        time: new Date(Date.now() - i * 3600000),
                        status: Math.random() > 0.2 ? 'success' : 'error',
                        duration: Math.floor(Math.random() * 5000) + 500
                      }))
                    ).slice(0, 20).map((exec, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          {exec.status === 'success' ? (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-500" />
                          )}
                          <div>
                            <p className="font-medium text-sm">{exec.workflow}</p>
                            <p className="text-xs text-gray-500">{exec.time.toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{exec.duration}ms</p>
                          <Badge variant="outline" className="text-xs">
                            {exec.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>n8n Connection Settings</CardTitle>
                <CardDescription>Configure your n8n instance connection</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">n8n Instance URL</label>
                  <Input
                    placeholder="https://n8n.example.com"
                    value={connectionUrl}
                    onChange={(e) => setConnectionUrl(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">API Key</label>
                  <Input
                    type="password"
                    placeholder="Enter your n8n API key"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                  />
                </div>
                <Button onClick={connectToN8n} className="bg-purple-600 hover:bg-purple-700">
                  <Zap className="w-4 h-4 mr-2" />
                  Connect to n8n
                </Button>
                {isConnected && (
                  <Alert className="bg-green-50 border-green-200">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      Successfully connected to n8n instance
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Default Execution Mode</label>
                  <Select defaultValue="automatic">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="automatic">Automatic</SelectItem>
                      <SelectItem value="manual">Manual</SelectItem>
                      <SelectItem value="webhook">Webhook Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Timezone</label>
                  <Select defaultValue="utc">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="utc">UTC</SelectItem>
                      <SelectItem value="america/new_york">America/New York</SelectItem>
                      <SelectItem value="europe/london">Europe/London</SelectItem>
                      <SelectItem value="asia/tokyo">Asia/Tokyo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default App
