// Update this page (the content is just a fallback if you fail to update the page)

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="bg-card border-b border-border p-4">
        <div className="container mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">Federal Doctor</h1>
          <div className="flex gap-4">
            <a href="/dashboard-federaldoctor-equipe" className="text-foreground hover:text-primary transition-colors">
              Dashboard Equipe
            </a>
            <a href="/dashboard-federaldoctor-interno" className="text-foreground hover:text-primary transition-colors">
              Dashboard Interno
            </a>
            <a href="/dashboard-federaldoctor-cadastro" className="text-foreground hover:text-primary transition-colors">
              Cadastro de Metas
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="text-center max-w-4xl mx-auto px-6">
          <h1 className="text-5xl font-bold mb-6 text-foreground">
            Sistema de Dashboards
            <span className="text-primary block">Federal Doctor</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            Plataforma completa para acompanhamento de vendas e metas da equipe comercial
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <div className="bg-card p-6 rounded-lg border border-border">
              <h3 className="text-lg font-semibold mb-3 text-foreground">Dashboard Equipe</h3>
              <p className="text-muted-foreground text-sm">
                Visualização pública do desempenho da equipe em percentuais
              </p>
              <a 
                href="/dashboard-federaldoctor-equipe" 
                className="inline-block mt-4 text-primary hover:underline"
              >
                Acessar →
              </a>
            </div>
            
            <div className="bg-card p-6 rounded-lg border border-border">
              <h3 className="text-lg font-semibold mb-3 text-foreground">Dashboard Interno</h3>
              <p className="text-muted-foreground text-sm">
                Dados completos de vendas e análises detalhadas (privado)
              </p>
              <a 
                href="/dashboard-federaldoctor-interno" 
                className="inline-block mt-4 text-primary hover:underline"
              >
                Acessar →
              </a>
            </div>
            
            <div className="bg-card p-6 rounded-lg border border-border">
              <h3 className="text-lg font-semibold mb-3 text-foreground">Cadastro de Metas</h3>
              <p className="text-muted-foreground text-sm">
                Gerenciamento de metas mensais por vendedor e fornecedor
              </p>
              <a 
                href="/dashboard-federaldoctor-cadastro" 
                className="inline-block mt-4 text-primary hover:underline"
              >
                Acessar →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
