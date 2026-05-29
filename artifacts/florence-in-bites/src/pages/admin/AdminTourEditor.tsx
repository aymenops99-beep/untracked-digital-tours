import React, { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { AdminLayout } from "@/components/AdminLayout";
import {
  useGetTour,
  useUpdateTour,
  useCreateStop,
  useUpdateStop,
  useDeleteStop,
  useReorderStops,
  useTogglePublish,
  useListUsers,
  useListAssignments,
  useAssignTour,
  useUnassignTour,
  getGetTourQueryKey,
  getListAssignmentsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useUpload } from "@workspace/object-storage-web";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LocationAutocomplete, LocationCoords } from "@/components/LocationAutocomplete";
import { Save, Plus, Trash2, GripVertical, Image as ImageIcon, Music, MapPin, X } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Stop } from "@workspace/api-client-react/dist/generated/api.schemas";

// --- Sortable Stop Item ---
function SortableStopItem({
  stop,
  onUpdate,
  onDelete,
}: {
  stop: Stop;
  onUpdate: (id: number, data: any) => void;
  onDelete: (id: number) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: stop.id.toString() });
  const style = { transform: CSS.Transform.toString(transform), transition };

  const [expanded, setExpanded] = useState(false);
  const [localTitle, setLocalTitle] = useState(stop.title);
  const [localDesc, setLocalDesc] = useState(stop.description);
  const [localLat, setLocalLat] = useState(String(stop.lat));
  const [localLng, setLocalLng] = useState(String(stop.lng));

  const { uploadFile: uploadAudio, isUploading: isUploadingAudio } = useUpload({
    onSuccess: (res) => onUpdate(stop.id, { audioFileUrl: "/api/storage" + res.objectPath }),
  });
  const { uploadFile: uploadImage, isUploading: isUploadingImage } = useUpload({
    onSuccess: (res) => {
      const newImages = [...(stop.imageUrls || []), "/api/storage" + res.objectPath];
      onUpdate(stop.id, { imageUrls: newImages });
    },
  });

  const handleSave = () => {
    onUpdate(stop.id, { title: localTitle, description: localDesc, lat: parseFloat(localLat), lng: parseFloat(localLng) });
    setExpanded(false);
  };

  return (
    <Card ref={setNodeRef} style={style} className="mb-4 bg-white">
      <CardHeader className="p-4 py-3 flex flex-row items-center space-y-0">
        <div {...attributes} {...listeners} className="cursor-grab mr-3 text-slate-400 hover:text-slate-600">
          <GripVertical className="w-5 h-5" />
        </div>
        <div className="flex-1 font-medium cursor-pointer" onClick={() => setExpanded(!expanded)}>{stop.title}</div>
        <div className="flex items-center gap-2">
          {stop.audioFileUrl && <Music className="w-4 h-4 text-blue-500" />}
          {stop.imageUrls && stop.imageUrls.length > 0 && <ImageIcon className="w-4 h-4 text-green-500" />}
          <Button variant="ghost" size="sm" onClick={() => setExpanded(!expanded)}>{expanded ? "Close" : "Edit"}</Button>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent className="p-4 border-t border-slate-100 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Title</label>
            <Input value={localTitle} onChange={(e) => setLocalTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <Textarea value={localDesc} onChange={(e) => setLocalDesc(e.target.value)} rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Latitude</label>
              <Input value={localLat} onChange={(e) => setLocalLat(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Longitude</label>
              <Input value={localLng} onChange={(e) => setLocalLng(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="text-sm font-medium block mb-2">Audio Track</label>
              {stop.audioFileUrl && <div className="text-xs text-blue-600 mb-2 truncate">Current: {stop.audioFileUrl.split("/").pop()}</div>}
              <Input type="file" accept="audio/*" onChange={(e) => e.target.files?.[0] && uploadAudio(e.target.files[0])} disabled={isUploadingAudio} className="text-xs" />
            </div>
            <div>
              <label className="text-sm font-medium block mb-2">Images</label>
              {stop.imageUrls && stop.imageUrls.length > 0 && (
                <div className="flex gap-2 mb-2 overflow-x-auto">
                  {stop.imageUrls.map((img, i) => (
                    <div key={i} className="relative group w-12 h-12 shrink-0">
                      <img src={img} alt="" className="w-full h-full object-cover rounded" />
                      <button
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center opacity-0 group-hover:opacity-100 text-[10px]"
                        onClick={() => onUpdate(stop.id, { imageUrls: stop.imageUrls?.filter((_, idx) => idx !== i) })}
                      ><X className="w-3 h-3" /></button>
                    </div>
                  ))}
                </div>
              )}
              <Input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])} disabled={isUploadingImage} className="text-xs" />
            </div>
          </div>
          <div className="flex justify-between items-center mt-4">
            <Button variant="destructive" size="sm" onClick={() => { if (confirm("Delete this stop?")) onDelete(stop.id); }}>
              <Trash2 className="w-4 h-4 mr-2" /> Delete Stop
            </Button>
            <Button size="sm" onClick={handleSave}><Save className="w-4 h-4 mr-2" /> Save Changes</Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

// --- Main Editor ---
export default function AdminTourEditor() {
  const { id } = useParams<{ id: string }>();
  const tourId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: tour, isLoading } = useGetTour(tourId, { query: { enabled: !!tourId } });
  const { data: users } = useListUsers();
  const { data: assignments } = useListAssignments(tourId, { query: { enabled: !!tourId } });

  const updateTour = useUpdateTour();
  const togglePublish = useTogglePublish();
  const createStop = useCreateStop();
  const updateStop = useUpdateStop();
  const deleteStop = useDeleteStop();
  const reorderStops = useReorderStops();
  const assignTour = useAssignTour();
  const unassignTour = useUnassignTour();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [cityCoords, setCityCoords] = useState<LocationCoords | null>(null);
  const [selectedUserToAssign, setSelectedUserToAssign] = useState<string>("");

  useEffect(() => {
    if (tour) {
      setTitle(tour.title);
      setDescription(tour.description);
      setCity(tour.city || "");
      if (tour.cityLat != null && tour.cityLng != null) {
        setCityCoords({ lat: tour.cityLat, lng: tour.cityLng });
      }
    }
  }, [tour]);

  const { uploadFile: uploadCover, isUploading: isUploadingCover } = useUpload({
    onSuccess: (res) => handleUpdateTour({ coverImageUrl: "/api/storage" + res.objectPath }),
  });
  const { uploadFile: uploadGpx, isUploading: isUploadingGpx } = useUpload({
    onSuccess: (res) => handleUpdateTour({ gpxFileUrl: "/api/storage" + res.objectPath }),
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleUpdateTour = (data: any) => {
    updateTour.mutate({ id: tourId, data }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTourQueryKey(tourId) }),
    });
  };

  const handleTogglePublish = () => {
    if (!tour) return;
    togglePublish.mutate({ id: tourId, data: { published: !tour.published } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTourQueryKey(tourId) }),
    });
  };

  const handleSaveTourDetails = () => {
    handleUpdateTour({
      title,
      description,
      city: city || null,
      cityLat: cityCoords?.lat ?? null,
      cityLng: cityCoords?.lng ?? null,
    });
  };

  const handleCreateStop = () => {
    const newOrder = tour?.stops?.length || 0;
    createStop.mutate({
      tourId,
      data: {
        title: "New Stop",
        description: "",
        lat: cityCoords?.lat ?? tour?.cityLat ?? 43.7696,
        lng: cityCoords?.lng ?? tour?.cityLng ?? 11.2558,
        orderIndex: newOrder,
      },
    }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTourQueryKey(tourId) }),
    });
  };

  const handleUpdateStop = (stopId: number, data: any) => {
    updateStop.mutate({ id: stopId, data }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTourQueryKey(tourId) }),
    });
  };

  const handleDeleteStop = (stopId: number) => {
    deleteStop.mutate({ id: stopId }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTourQueryKey(tourId) }),
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id && tour?.stops) {
      const oldIndex = tour.stops.findIndex((s) => s.id.toString() === active.id);
      const newIndex = tour.stops.findIndex((s) => s.id.toString() === over.id);
      const newStops = arrayMove(tour.stops, oldIndex, newIndex);
      queryClient.setQueryData(getGetTourQueryKey(tourId), { ...tour, stops: newStops });
      reorderStops.mutate({ data: { tourId, stopIds: newStops.map((s) => s.id) } }, {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTourQueryKey(tourId) }),
      });
    }
  };

  const handleAssign = () => {
    if (!selectedUserToAssign) return;
    assignTour.mutate({ id: tourId, data: { userId: parseInt(selectedUserToAssign, 10) } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAssignmentsQueryKey(tourId) });
        setSelectedUserToAssign("");
      },
    });
  };

  const handleUnassign = (userId: number) => {
    unassignTour.mutate({ id: tourId, userId }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListAssignmentsQueryKey(tourId) }),
    });
  };

  if (isLoading) return <AdminLayout><div className="p-10 text-center">Loading tour details…</div></AdminLayout>;
  if (!tour) return <AdminLayout><div className="p-10 text-center">Tour not found.</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Button variant="ghost" size="sm" onClick={() => setLocation("/admin/tours")} className="-ml-3 text-slate-500">
              &larr; Back
            </Button>
            <h1 className="text-2xl font-bold text-slate-900">{tour.title}</h1>
            <Badge variant={tour.published ? "default" : "secondary"}>
              {tour.published ? "Published" : "Draft"}
            </Badge>
          </div>
          {tour.city && (
            <p className="text-sm text-slate-500 flex items-center gap-1 ml-1">
              <MapPin className="w-3 h-3" /> {tour.city}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleTogglePublish}>
            {tour.published ? "Unpublish Tour" : "Publish Tour"}
          </Button>
          <Button onClick={handleSaveTourDetails}>
            <Save className="w-4 h-4 mr-2" /> Save Tour
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Tour Details */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="bg-white">
            <CardHeader><CardTitle className="text-lg">Tour Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
              </div>

              {/* Location with autocomplete */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="text-sm font-medium flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-slate-500" /> City / Destination
                </label>
                <LocationAutocomplete
                  value={city}
                  coordinates={cityCoords}
                  onChange={(val, coords) => { setCity(val); setCityCoords(coords); }}
                  placeholder="Type a city or destination…"
                />
                {!cityCoords && (
                  <p className="text-xs text-slate-400">Sets the map center for guests on this tour.</p>
                )}
              </div>

              {/* Cover image */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="text-sm font-medium">Cover Image</label>
                {tour.coverImageUrl && (
                  <div className="aspect-[16/9] w-full rounded overflow-hidden mb-2 border border-slate-200">
                    <img src={tour.coverImageUrl} alt="Cover" className="w-full h-full object-cover" />
                  </div>
                )}
                <Input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadCover(e.target.files[0])} disabled={isUploadingCover} />
              </div>

              {/* GPX file */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="text-sm font-medium">GPX Route File</label>
                <p className="text-xs text-slate-400">Upload a GPX track — it will appear as the route overlay on the guest map.</p>
                {tour.gpxFileUrl && (
                  <div className="text-sm text-blue-600 mb-2 bg-blue-50 p-2 rounded flex items-center gap-2">
                    <MapPin className="w-3 h-3 shrink-0" />
                    Route uploaded: {tour.gpxFileUrl.split("/").pop()}
                  </div>
                )}
                <Input type="file" accept=".gpx" onChange={(e) => e.target.files?.[0] && uploadGpx(e.target.files[0])} disabled={isUploadingGpx} />
              </div>
            </CardContent>
          </Card>

          {/* Assigned Users */}
          <Card className="bg-white">
            <CardHeader><CardTitle className="text-lg">Assigned Users</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Select value={selectedUserToAssign} onValueChange={setSelectedUserToAssign}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select user…" />
                  </SelectTrigger>
                  <SelectContent>
                    {users?.map((u) => (
                      <SelectItem key={u.id} value={u.id.toString()}>{u.name} ({u.email})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleAssign} disabled={!selectedUserToAssign}>Add</Button>
              </div>
              <div className="space-y-2 mt-4">
                {assignments?.length === 0 ? (
                  <p className="text-sm text-slate-500">No users assigned.</p>
                ) : (
                  assignments?.map((u) => (
                    <div key={u.id} className="flex justify-between items-center p-2 bg-slate-50 rounded border border-slate-100 text-sm">
                      <span>{u.name}</span>
                      <button onClick={() => handleUnassign(u.id)} className="text-red-500 hover:text-red-700">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Stops */}
        <div className="lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-slate-900">Tour Stops</h2>
            <Button onClick={handleCreateStop} size="sm">
              <Plus className="w-4 h-4 mr-2" /> Add Stop
            </Button>
          </div>

          {tour.stops && tour.stops.length > 0 ? (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={tour.stops.map((s) => s.id.toString())} strategy={verticalListSortingStrategy}>
                {tour.stops.map((stop) => (
                  <SortableStopItem key={stop.id} stop={stop} onUpdate={handleUpdateStop} onDelete={handleDeleteStop} />
                ))}
              </SortableContext>
            </DndContext>
          ) : (
            <div className="text-center p-12 bg-white rounded-lg border border-dashed border-slate-300">
              <MapPin className="w-8 h-8 text-slate-300 mx-auto mb-3" />
              <h3 className="text-slate-900 font-medium">No stops yet</h3>
              <p className="text-slate-500 text-sm mt-1 mb-4">Add your first stop to build the tour itinerary.</p>
              <Button onClick={handleCreateStop} variant="outline">
                <Plus className="w-4 h-4 mr-2" /> Add Stop
              </Button>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
