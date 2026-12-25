import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";

export default function LegalPage() {
  return (
    <div className="min-h-screen bg-naya-cream">
      <Navbar />
      
      <PageHeader
        title="Mentions légales"
        description="Conditions d'utilisation et protection des données"
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card className="p-8 space-y-8">
          <section>
            <h2 className="font-serif text-2xl font-bold text-naya-text mb-3">
              1. Acceptation des conditions
            </h2>
            <p className="text-naya-text/70 leading-relaxed">
              En accédant à Naya Cuisine, vous acceptez les présentes conditions d&apos;utilisation. 
              Si vous n&apos;acceptez pas ces conditions, veuillez ne pas utiliser ce site.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-naya-text mb-3">
              2. Utilisation du site
            </h2>
            <p className="text-naya-text/70 leading-relaxed">
              Naya Cuisine est une plateforme de partage de recettes culinaires. Vous vous engagez 
              à utiliser ce site de manière responsable et à ne pas publier de contenu illégal, 
              offensant ou inapproprié.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-naya-text mb-3">
              3. Compte utilisateur
            </h2>
            <p className="text-naya-text/70 leading-relaxed">
              Pour accéder à certaines fonctionnalités, vous devez créer un compte. Vous êtes 
              responsable de la confidentialité de vos identifiants de connexion et de toutes 
              les activités effectuées sous votre compte.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-naya-text mb-3">
              4. Contenu utilisateur
            </h2>
            <p className="text-naya-text/70 leading-relaxed">
              En publiant du contenu sur Naya Cuisine, vous garantissez que vous en êtes l&apos;auteur 
              ou que vous disposez des droits nécessaires pour le partager. Vous nous accordez une 
              licence mondiale, non exclusive et gratuite pour utiliser, afficher et distribuer votre contenu.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-naya-text mb-3">
              5. Limitation de responsabilité
            </h2>
            <p className="text-naya-text/70 leading-relaxed">
              Naya Cuisine ne peut être tenu responsable des dommages directs ou indirects résultant 
              de l&apos;utilisation de ce site ou de l&apos;impossibilité de l&apos;utiliser. Les informations 
              nutritionnelles sont fournies à titre indicatif et ne remplacent pas un avis médical.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-naya-text mb-3">
              6. Contact
            </h2>
            <p className="text-naya-text/70 leading-relaxed mb-2">
              Pour toute question concernant ces conditions d&apos;utilisation, vous pouvez nous contacter via la page Aide.
            </p>
          </section>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
