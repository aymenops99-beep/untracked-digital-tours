import { useListTours } from "@workspace/api-client-react";
import { Link } from "wouter";

export default function MyTours() {
  const { data: tours, isLoading } = useListTours();

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center text-muted-foreground">
        Loading your tours...
      </div>
    );
  }

  const assignedTours = tours?.filter(t => t.published) || []; // Using published tours as a proxy for available user tours, ideally backend gives only assigned tours for standard users

  return (
    <div className="min-h-[100dvh] bg-background p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-serif mb-8 text-foreground">Your Journeys</h1>
        
        {assignedTours.length === 0 ? (
          <div className="text-center py-20 border border-white/10 rounded-2xl bg-white/5">
            <h2 className="text-2xl font-serif mb-4 text-foreground">No tours available</h2>
            <p className="text-muted-foreground">Check back later or contact your administrator to assign a tour.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {assignedTours.map(tour => (
              <Link key={tour.id} href={`/tours/${tour.id}`}>
                <a className="block group relative overflow-hidden rounded-2xl aspect-[4/3] bg-card border border-white/10 hover:border-primary/50 transition-colors" data-testid={`link-tour-${tour.id}`}>
                  {tour.coverImageUrl ? (
                    <img 
                      src={tour.coverImageUrl} 
                      alt={tour.title}
                      className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-60 transition-opacity duration-700"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-background to-muted" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
                  
                  <div className="absolute bottom-0 left-0 w-full p-6">
                    <h2 className="text-2xl font-serif text-foreground mb-2">{tour.title}</h2>
                    <p className="text-sm text-muted-foreground line-clamp-2">{tour.description}</p>
                  </div>
                </a>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}