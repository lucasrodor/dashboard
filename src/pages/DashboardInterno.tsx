import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RefreshCw, LogOut, DollarSign, Target, TrendingUp, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/utils';

interface MetaGeral {
  id: number;
  valor_meta: number;
  mes_ano: string;
}

interface MetaVendedor {
  id: number;
  nome_vendedor: string;
  valor_meta: number;
  mes_ano: string;
}

interface MetaFornecedor {
  id: number;
  nome_fornecedor: string;
  valor_meta: number;
  mes_ano: string;
}

interface VendaData {
  CODVND: string;
  NOMVND: string;
  NOMMRC: string;
  DTAVDA: string;
  VLRVDA: number;
}

const DashboardInterno = () => {
  const { signOut } = useAuth();
  const [metaGeral, setMetaGeral] = useState<MetaGeral | null>(null);
  const [metasVendedores, setMetasVendedores] = useState<MetaVendedor[]>([]);
  const [metasFornecedores, setMetasFornecedores] = useState<MetaFornecedor[]>([]);
  const [vendas, setVendas] = useState<VendaData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const currentMonth = new Date().toISOString().slice(0, 7);

  const fetchMetas = async () => {
    try {
      const [geralResponse, vendedoresResponse, fornecedoresResponse] = await Promise.all([
        supabase
          .from('metas_gerais')
          .select('*')
          .eq('mes_ano', currentMonth)
          .maybeSingle(),
        supabase
          .from('metas_vendedores')
          .select('*')
          .eq('mes_ano', currentMonth),
        supabase
          .from('metas_fornecedores')
          .select('*')
          .eq('mes_ano', currentMonth)
      ]);

      if (geralResponse.error && geralResponse.error.code !== 'PGRST116') throw geralResponse.error;
      if (vendedoresResponse.error) throw vendedoresResponse.error;
      if (fornecedoresResponse.error) throw fornecedoresResponse.error;

      setMetaGeral(geralResponse.data);
      setMetasVendedores(vendedoresResponse.data || []);
      setMetasFornecedores(fornecedoresResponse.data || []);
    } catch (error) {
      console.error('Erro ao buscar metas:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar metas",
        variant: "destructive"
      });
    }
  };

  const fetchVendas = async () => {
    // Simulated sales data with more comprehensive data
    const mockVendas: VendaData[] = [
      { CODVND: "V001", NOMVND: "João Silva", NOMMRC: "Fornecedor A", DTAVDA: "15/01/2025", VLRVDA: 25000 },
      { CODVND: "V002", NOMVND: "Maria Santos", NOMMRC: "Fornecedor B", DTAVDA: "20/01/2025", VLRVDA: 18000 },
      { CODVND: "V003", NOMVND: "Carlos Lima", NOMMRC: "Fornecedor A", DTAVDA: "22/01/2025", VLRVDA: 32000 },
      { CODVND: "V001", NOMVND: "João Silva", NOMMRC: "Fornecedor C", DTAVDA: "25/01/2025", VLRVDA: 15000 },
      { CODVND: "V002", NOMVND: "Maria Santos", NOMMRC: "Fornecedor A", DTAVDA: "26/01/2025", VLRVDA: 22000 },
      { CODVND: "V004", NOMVND: "Ana Costa", NOMMRC: "Fornecedor B", DTAVDA: "27/01/2025", VLRVDA: 28000 },
    ];
    setVendas(mockVendas);
  };

  const loadData = async () => {
    setLoading(true);
    await Promise.all([fetchMetas(), fetchVendas()]);
    setLastUpdate(new Date());
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalVendas = vendas.reduce((total, venda) => total + venda.VLRVDA, 0);
  const ticketMedio = vendas.length > 0 ? totalVendas / vendas.length : 0;
  
  const vendasPorVendedor = metasVendedores.map(meta => {
    const vendasVendedor = vendas
      .filter(venda => venda.NOMVND === meta.nome_vendedor)
      .reduce((total, venda) => total + venda.VLRVDA, 0);
    
    return {
      nome: meta.nome_vendedor,
      vendas: vendasVendedor,
      meta: meta.valor_meta,
      percentual: meta.valor_meta > 0 ? (vendasVendedor / meta.valor_meta) * 100 : 0
    };
  }).sort((a, b) => b.vendas - a.vendas);

  const vendasPorFornecedor = metasFornecedores.map(meta => {
    const vendasFornecedor = vendas
      .filter(venda => venda.NOMMRC === meta.nome_fornecedor)
      .reduce((total, venda) => total + venda.VLRVDA, 0);
    
    return {
      nome: meta.nome_fornecedor,
      vendas: vendasFornecedor,
      meta: meta.valor_meta,
      percentual: meta.valor_meta > 0 ? (vendasFornecedor / meta.valor_meta) * 100 : 0
    };
  });

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Logout realizado",
        description: "Você foi desconectado com sucesso"
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao fazer logout",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-foreground">Dashboard Interno</h1>
            <Button disabled>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Carregando...
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="bg-muted/50 h-20"></CardHeader>
                <CardContent className="h-32 bg-muted/30"></CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="container mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard Interno Federal Doctor</h1>
            <p className="text-muted-foreground">
              Visão completa dos dados de vendas • Última atualização: {lastUpdate.toLocaleTimeString()}
            </p>
          </div>
          <div className="flex gap-2">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Hoje</SelectItem>
                <SelectItem value="week">Esta Semana</SelectItem>
                <SelectItem value="month">Este Mês</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={loadData} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Atualizar
            </Button>
            <Button onClick={handleSignOut} variant="outline">
              <LogOut className="mr-2 h-4 w-4" />
              Sair
            </Button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Vendas</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalVendas)}</div>
              <p className="text-xs text-muted-foreground">
                Meta: {metaGeral ? formatCurrency(metaGeral.valor_meta) : 'Não definida'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Meta Atingida</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metaGeral && metaGeral.valor_meta > 0 
                  ? Math.round((totalVendas / metaGeral.valor_meta) * 100)
                  : 0}%
              </div>
              <p className="text-xs text-muted-foreground">Do objetivo mensal</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(ticketMedio)}</div>
              <p className="text-xs text-muted-foreground">Por transação</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Transações</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{vendas.length}</div>
              <p className="text-xs text-muted-foreground">Vendas realizadas</p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Analytics */}
        <Tabs defaultValue="vendedores" className="space-y-4">
          <TabsList>
            <TabsTrigger value="vendedores">Vendedores</TabsTrigger>
            <TabsTrigger value="fornecedores">Fornecedores</TabsTrigger>
          </TabsList>

          <TabsContent value="vendedores" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Performance por Vendedor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {vendasPorVendedor.map((vendedor) => (
                    <div key={vendedor.nome} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{vendedor.nome}</h3>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          vendedor.percentual >= 100 
                            ? 'bg-green-100 text-green-800' 
                            : vendedor.percentual >= 80 
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {Math.round(vendedor.percentual)}%
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Vendas:</span>
                          <span className="ml-2 font-medium">{formatCurrency(vendedor.vendas)}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Meta:</span>
                          <span className="ml-2 font-medium">{formatCurrency(vendedor.meta)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="fornecedores" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Performance por Fornecedor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {vendasPorFornecedor.map((fornecedor) => (
                    <div key={fornecedor.nome} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{fornecedor.nome}</h3>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          fornecedor.percentual >= 100 
                            ? 'bg-green-100 text-green-800' 
                            : fornecedor.percentual >= 80 
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {Math.round(fornecedor.percentual)}%
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Vendas:</span>
                          <span className="ml-2 font-medium">{formatCurrency(fornecedor.vendas)}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Meta:</span>
                          <span className="ml-2 font-medium">{formatCurrency(fornecedor.meta)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default DashboardInterno;