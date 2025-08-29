import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogOut, Save, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface MetaForm {
  mes_ano: string;
  valor_meta: string;
  nome_vendedor?: string;
  nome_fornecedor?: string;
}

const DashboardCadastro = () => {
  const { signOut } = useAuth();
  const [metaGeral, setMetaGeral] = useState<MetaForm>({ mes_ano: '', valor_meta: '' });
  const [metaVendedor, setMetaVendedor] = useState<MetaForm>({ mes_ano: '', valor_meta: '', nome_vendedor: '' });
  const [metaFornecedor, setMetaFornecedor] = useState<MetaForm>({ mes_ano: '', valor_meta: '', nome_fornecedor: '' });
  const [loading, setLoading] = useState(false);

  const currentMonth = new Date().toISOString().slice(0, 7);

  React.useEffect(() => {
    setMetaGeral(prev => ({ ...prev, mes_ano: currentMonth }));
    setMetaVendedor(prev => ({ ...prev, mes_ano: currentMonth }));
    setMetaFornecedor(prev => ({ ...prev, mes_ano: currentMonth }));
  }, [currentMonth]);

  const handleSaveMetaGeral = async () => {
    if (!metaGeral.mes_ano || !metaGeral.valor_meta) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('metas_gerais')
        .upsert({
          mes_ano: metaGeral.mes_ano,
          valor_meta: parseFloat(metaGeral.valor_meta)
        }, {
          onConflict: 'mes_ano'
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Meta geral salva com sucesso"
      });
      setMetaGeral({ mes_ano: currentMonth, valor_meta: '' });
    } catch (error) {
      console.error('Erro ao salvar meta geral:', error);
      toast({
        title: "Erro",
        description: "Erro ao salvar meta geral",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMetaVendedor = async () => {
    if (!metaVendedor.mes_ano || !metaVendedor.valor_meta || !metaVendedor.nome_vendedor) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('metas_vendedores')
        .upsert({
          mes_ano: metaVendedor.mes_ano,
          nome_vendedor: metaVendedor.nome_vendedor,
          valor_meta: parseFloat(metaVendedor.valor_meta)
        }, {
          onConflict: 'mes_ano,nome_vendedor'
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Meta do vendedor salva com sucesso"
      });
      setMetaVendedor({ mes_ano: currentMonth, valor_meta: '', nome_vendedor: '' });
    } catch (error) {
      console.error('Erro ao salvar meta do vendedor:', error);
      toast({
        title: "Erro",
        description: "Erro ao salvar meta do vendedor",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMetaFornecedor = async () => {
    if (!metaFornecedor.mes_ano || !metaFornecedor.valor_meta || !metaFornecedor.nome_fornecedor) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('metas_fornecedores')
        .upsert({
          mes_ano: metaFornecedor.mes_ano,
          nome_fornecedor: metaFornecedor.nome_fornecedor,
          valor_meta: parseFloat(metaFornecedor.valor_meta)
        }, {
          onConflict: 'mes_ano,nome_fornecedor'
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Meta do fornecedor salva com sucesso"
      });
      setMetaFornecedor({ mes_ano: currentMonth, valor_meta: '', nome_fornecedor: '' });
    } catch (error) {
      console.error('Erro ao salvar meta do fornecedor:', error);
      toast({
        title: "Erro",
        description: "Erro ao salvar meta do fornecedor",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="container mx-auto max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Cadastro de Metas</h1>
            <p className="text-muted-foreground">
              Gerencie as metas mensais da equipe Federal Doctor
            </p>
          </div>
          <Button onClick={handleSignOut} variant="outline">
            <LogOut className="mr-2 h-4 w-4" />
            Sair
          </Button>
        </div>

        <Tabs defaultValue="geral" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="geral">Meta Geral</TabsTrigger>
            <TabsTrigger value="vendedores">Vendedores</TabsTrigger>
            <TabsTrigger value="fornecedores">Fornecedores</TabsTrigger>
          </TabsList>

          {/* Meta Geral */}
          <TabsContent value="geral">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Meta Geral da Empresa
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="mes-ano-geral">Mês/Ano *</Label>
                    <Input
                      id="mes-ano-geral"
                      type="month"
                      value={metaGeral.mes_ano}
                      onChange={(e) => setMetaGeral(prev => ({ ...prev, mes_ano: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="valor-meta-geral">Valor da Meta (R$) *</Label>
                    <Input
                      id="valor-meta-geral"
                      type="number"
                      step="0.01"
                      placeholder="0,00"
                      value={metaGeral.valor_meta}
                      onChange={(e) => setMetaGeral(prev => ({ ...prev, valor_meta: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <Button 
                  onClick={handleSaveMetaGeral} 
                  disabled={loading}
                  className="w-full md:w-auto"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {loading ? 'Salvando...' : 'Salvar Meta Geral'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Meta Vendedores */}
          <TabsContent value="vendedores">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Meta por Vendedor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="mes-ano-vendedor">Mês/Ano *</Label>
                    <Input
                      id="mes-ano-vendedor"
                      type="month"
                      value={metaVendedor.mes_ano}
                      onChange={(e) => setMetaVendedor(prev => ({ ...prev, mes_ano: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nome-vendedor">Nome do Vendedor *</Label>
                    <Input
                      id="nome-vendedor"
                      type="text"
                      placeholder="Ex: João Silva"
                      value={metaVendedor.nome_vendedor}
                      onChange={(e) => setMetaVendedor(prev => ({ ...prev, nome_vendedor: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="valor-meta-vendedor">Valor da Meta (R$) *</Label>
                    <Input
                      id="valor-meta-vendedor"
                      type="number"
                      step="0.01"
                      placeholder="0,00"
                      value={metaVendedor.valor_meta}
                      onChange={(e) => setMetaVendedor(prev => ({ ...prev, valor_meta: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <Button 
                  onClick={handleSaveMetaVendedor} 
                  disabled={loading}
                  className="w-full md:w-auto"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {loading ? 'Salvando...' : 'Salvar Meta do Vendedor'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Meta Fornecedores */}
          <TabsContent value="fornecedores">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Meta por Fornecedor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="mes-ano-fornecedor">Mês/Ano *</Label>
                    <Input
                      id="mes-ano-fornecedor"
                      type="month"
                      value={metaFornecedor.mes_ano}
                      onChange={(e) => setMetaFornecedor(prev => ({ ...prev, mes_ano: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nome-fornecedor">Nome do Fornecedor *</Label>
                    <Input
                      id="nome-fornecedor"
                      type="text"
                      placeholder="Ex: Fornecedor A"
                      value={metaFornecedor.nome_fornecedor}
                      onChange={(e) => setMetaFornecedor(prev => ({ ...prev, nome_fornecedor: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="valor-meta-fornecedor">Valor da Meta (R$) *</Label>
                    <Input
                      id="valor-meta-fornecedor"
                      type="number"
                      step="0.01"
                      placeholder="0,00"
                      value={metaFornecedor.valor_meta}
                      onChange={(e) => setMetaFornecedor(prev => ({ ...prev, valor_meta: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <Button 
                  onClick={handleSaveMetaFornecedor} 
                  disabled={loading}
                  className="w-full md:w-auto"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {loading ? 'Salvando...' : 'Salvar Meta do Fornecedor'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Instructions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Instruções de Uso</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>• <strong>Meta Geral:</strong> Define o objetivo total de vendas da empresa para o mês</p>
            <p>• <strong>Meta por Vendedor:</strong> Define objetivos individuais para cada vendedor</p>
            <p>• <strong>Meta por Fornecedor:</strong> Define objetivos de vendas por marca/fornecedor</p>
            <p>• Se uma meta para o mesmo período já existir, ela será atualizada automaticamente</p>
            <p>• Use o formato YYYY-MM para o campo Mês/Ano (ex: 2025-01 para Janeiro/2025)</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardCadastro;