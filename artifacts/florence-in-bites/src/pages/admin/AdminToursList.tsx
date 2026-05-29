import { useState } from "react";
import { useLocation } from "wouter";
import {
  useListTours,
  useCreateTour,
  useDeleteTour,
  useTogglePublish,
  getListToursQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/AdminLayout";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LocationAutocomplete, LocationCoords } from "@/components/LocationAutocomplete";
import { Plus, Edit2, Trash2, Eye, EyeOff, MapPin } from "lucide-react";

export default function AdminToursList() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: tours, isLoading } = useListTours();
  const createTour = useCreateTour();
  const deleteTour = useDeleteTour();
  const togglePublish = useTogglePublish();

  const [isNewTourOpen, setIsNewTourOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newCoords, setNewCoords] = useState<LocationCoords | null>(null);

  const resetForm = () => {
    setNewTitle("");
    setNewDesc("");
    setNewCity("");
    setNewCoords(null);
  };

  const handleCreate = () => {
    createTour.mutate(
      {
        data: {
          title: newTitle,
          description: newDesc,
          city: newCity || undefined,
          cityLat: newCoords?.lat,
          cityLng: newCoords?.lng,
          published: false,
        },
      },
      {
        onSuccess: (newTour) => {
          queryClient.invalidateQueries({ queryKey: getListToursQueryKey() });
          setIsNewTourOpen(false);
          resetForm();
          setLocation(`/admin/tours/${newTour.id}`);
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this tour?")) {
      deleteTour.mutate({ id }, {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getListToursQueryKey() }),
      });
    }
  };

  const handleTogglePublish = (id: number, currentStatus: boolean) => {
    togglePublish.mutate(
      { id, data: { published: !currentStatus } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListToursQueryKey() }) }
    );
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Tours</h1>
          <p className="text-slate-500">Manage your walking tours.</p>
        </div>

        <Dialog open={isNewTourOpen} onOpenChange={(open) => { setIsNewTourOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-tour">
              <Plus className="w-4 h-4 mr-2" /> New Tour
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Tour</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title <span className="text-red-500">*</span></label>
                <Input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="E.g. Renaissance Secrets"
                  data-testid="input-tour-title"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  City / Destination <span className="text-red-500">*</span>
                </label>
                <LocationAutocomplete
                  value={newCity}
                  coordinates={newCoords}
                  onChange={(val, coords) => { setNewCity(val); setNewCoords(coords); }}
                  placeholder="Type a city or destination…"
                />
                {!newCoords && (
                  <p className="text-xs text-slate-400">
                    Start typing — select from suggestions to confirm the location.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Brief description of the tour"
                  rows={3}
                  data-testid="input-tour-desc"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsNewTourOpen(false)}>Cancel</Button>
              <Button
                onClick={handleCreate}
                disabled={!newTitle || !newCoords || createTour.isPending}
                data-testid="button-submit-tour"
              >
                {createTour.isPending ? "Creating…" : "Create Tour"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-slate-500">Loading tours…</TableCell>
              </TableRow>
            ) : tours?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-slate-500">No tours found.</TableCell>
              </TableRow>
            ) : (
              tours?.map((tour) => (
                <TableRow key={tour.id}>
                  <TableCell className="font-medium">{tour.title}</TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {tour.city ? (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" /> {tour.city}
                      </span>
                    ) : (
                      <span className="text-slate-300 italic text-xs">No location set</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={tour.published ? "default" : "secondary"}>
                      {tour.published ? "Published" : "Draft"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-slate-500">{new Date(tour.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleTogglePublish(tour.id, tour.published)} title={tour.published ? "Unpublish" : "Publish"}>
                        {tour.published ? <EyeOff className="w-4 h-4 text-slate-500" /> : <Eye className="w-4 h-4 text-slate-500" />}
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setLocation(`/admin/tours/${tour.id}`)} title="Edit">
                        <Edit2 className="w-4 h-4 text-blue-600" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(tour.id)} title="Delete">
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  );
}
