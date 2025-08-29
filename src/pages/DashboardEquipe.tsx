import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RefreshCw, Trophy, TrendingUp, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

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

const DashboardEquipe = () => {
  const [metasVendedores, setMetasVendedores] = useState<MetaVendedor[]>([]);
  const [metasFornecedores, setMetasFornecedores] = useState<MetaFornecedor[]>([]);
  const [vendas, setVendas] = useState<VendaData[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format

  const fetchMetas = async () => {
    try {
      const [vendedoresResponse, fornecedoresResponse] = await Promise.all([
        supabase
          .from('metas_vendedores')
          .select('*')
          .eq('mes_ano', currentMonth),
        supabase
          .from('metas_fornecedores')
          .select('*')
          .eq('mes_ano', currentMonth)
      ]);

      if (vendedoresResponse.error) throw vendedoresResponse.error;
      if (fornecedoresResponse.error) throw fornecedoresResponse.error;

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
    // Simulated sales data - replace with actual API call
    const mockVendas: VendaData[] = [
      { CODVND: "V001", NOMVND: "João Silva", NOMMRC: "Fornecedor A", DTAVDA: "15/01/2025", VLRVDA: 25000 },
      { CODVND: "V002", NOMVND: "Maria Santos", NOMMRC: "Fornecedor B", DTAVDA: "20/01/2025", VLRVDA: 18000 },
      { CODVND: "V003", NOMVND: "Carlos Lima", NOMMRC: "Fornecedor A", DTAVDA: "22/01/2025", VLRVDA: 32000 },
      { CODVND: "V001", NOMVND: "João Silva", NOMMRC: "Fornecedor C", DTAVDA: "25/01/2025", VLRVDA: 15000 },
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

  const calculateVendedorPerformance = () => {
    return metasVendedores.map(meta => {
      const vendasVendedor = vendas
        .filter(venda => venda.NOMVND === meta.nome_vendedor)
        .reduce((total, venda) => total + venda.VLRVDA, 0);
      
      const percentual = meta.valor_meta > 0 ? (vendasVendedor / meta.valor_meta) * 100 : 0;
      
      return {
        nome: meta.nome_vendedor,
        percentual: Math.round(percentual),
        status: percentual >= 100 ? 'success' : percentual >= 80 ? 'warning' : 'danger'
      };
    }).sort((a, b) => b.percentual - a.percentual);
  };

  const calculateFornecedorPerformance = () => {
    return metasFornecedores.map(meta => {
      const vendasFornecedor = vendas
        .filter(venda => venda.NOMMRC === meta.nome_fornecedor)
        .reduce((total, venda) => total + venda.VLRVDA, 0);
      
      const percentual = meta.valor_meta > 0 ? (vendasFornecedor / meta.valor_meta) * 100 : 0;
      
      return {
        nome: meta.nome_fornecedor,
        percentual: Math.round(percentual),
        status: percentual >= 100 ? 'success' : percentual >= 80 ? 'warning' : 'danger'
      };
    });
  };

  const vendedorPerformance = calculateVendedorPerformance();
  const fornecedorPerformance = calculateFornecedorPerformance();

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-foreground">Dashboard da Equipe</h1>
            <Button disabled>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Carregando...
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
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
            <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard da Equipe Federal Doctor</h1>
            <p className="text-muted-foreground">
              Desempenho público da equipe • Última atualização: {lastUpdate.toLocaleTimeString()}
            </p>
          </div>
          <Button onClick={loadData} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Atualizar
          </Button>
        </div>

        {/* KPIs Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Vendedores</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metasVendedores.length}</div>
              <p className="text-xs text-muted-foreground">Ativos no mês</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Fornecedores</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metasFornecedores.length}</div>
              <p className="text-xs text-muted-foreground">Com metas definidas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Média da Equipe</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {vendedorPerformance.length > 0 
                  ? Math.round(vendedorPerformance.reduce((acc, v) => acc + v.percentual, 0) / vendedorPerformance.length)
                  : 0}%
              </div>
              <p className="text-xs text-muted-foreground">Desempenho geral</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Ranking de Vendedores */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Ranking de Vendedores
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {vendedorPerformance.map((vendedor, index) => (
                  <div key={vendedor.nome} className="flex items-center space-x-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {vendedor.nome}
                      </p>
                      <Progress value={Math.min(vendedor.percentual, 100)} className="mt-1" />
                    </div>
                    <Badge 
                      variant={
                        vendedor.status === 'success' ? 'default' : 
                        vendedor.status === 'warning' ? 'secondary' : 'destructive'
                      }
                    >
                      {vendedor.percentual}%
                    </Badge>
                  </div>
                ))}
                {vendedorPerformance.length === 0 && (
                  <p className="text-muted-foreground text-center py-4">
                    Nenhuma meta de vendedor cadastrada para este mês
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Performance por Fornecedor */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Performance por Fornecedor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {fornecedorPerformance.map((fornecedor) => (
                  <div key={fornecedor.nome} className="flex items-center space-x-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-foreground truncate">
                          {fornecedor.nome}
                        </p>
                        <Badge 
                          variant={
                            fornecedor.status === 'success' ? 'default' : 
                            fornecedor.status === 'warning' ? 'secondary' : 'destructive'
                          }
                        >
                          {fornecedor.percentual}%
                        </Badge>
                      </div>
                      <Progress value={Math.min(fornecedor.percentual, 100)} className="mt-2" />
                    </div>
                  </div>
                ))}
                {fornecedorPerformance.length === 0 && (
                  <p className="text-muted-foreground text-center py-4">
                    Nenhuma meta de fornecedor cadastrada para este mês
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DashboardEquipe;