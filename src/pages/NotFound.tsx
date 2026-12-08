import SiteLayout from "@/components/SiteLayout";
const NotFound = () => {

  return (
    <SiteLayout content={{kind:"notfound"}}><div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">404</h1>
        <p className="text-xl text-muted-foreground mb-4">Oops! Page not found</p>
        <a href="/" className="text-accent hover:text-primary underline">
          Return to Home
        </a>
      </div>
    </div></SiteLayout>
  );
};

export default NotFound;
