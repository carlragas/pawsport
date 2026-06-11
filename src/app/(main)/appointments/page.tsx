"use client";

import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createClient } from "@/utils/supabase/client";
import { PawPrint, Calendar as CalendarIcon, Clock, Syringe, HeartPulse, Stethoscope, Microscope, Pill, Activity, Phone, MapPin, Globe, Camera, Crop, Trash2, Search, Check } from "lucide-react";
import { ImageCropper } from "@/components/image-cropper";

export default function AppointmentsPage() {
  const supabase = createClient();
  const [activeTab, setActiveTab] = useState<"pet" | "vaccine">("pet");
  const [userRole, setUserRole] = useState<string>("Member");
  const [userId, setUserId] = useState<string>("");
  const [households, setHouseholds] = useState<any[]>([]);
  const [pets, setPets] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Pet Form State
  const [petForm, setPetForm] = useState({
    name: "",
    species: "",
    breed: "",
    gender: "",
    household_id: "",
  });

  // Image upload states
  const [registerImageFile, setRegisterImageFile] = useState<File | null>(null);
  const [registerImagePreview, setRegisterImagePreview] = useState("");
  const [cropImageSrc, setCropImageSrc] = useState("");
  const [cropType, setCropType] = useState<"register" | null>(null);

  // Vaccine Form State
  const [vaxForm, setVaxForm] = useState({
    pet_id: "",
    vaccine_type: "",
    is_vaccinated_already: "yes",
    date_administered: "",
    expiration_date: "",
    scheduled_date: "",
    administered_by: "",
  });

  const [petSearch, setPetSearch] = useState("");
  const filteredPets = pets.filter(p => p.name.toLowerCase().includes(petSearch.toLowerCase()));

  // Drag to scroll state
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragMoved, setDragMoved] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftPos, setScrollLeftPos] = useState(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollContainerRef.current) return;
    setIsDragging(true);
    setDragMoved(false);
    setStartX(e.pageX - scrollContainerRef.current.offsetLeft);
    setScrollLeftPos(scrollContainerRef.current.scrollLeft);
  };
  const handleMouseLeave = () => setIsDragging(false);
  const handleMouseUp = () => setIsDragging(false);
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollContainerRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollContainerRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    if (Math.abs(walk) > 5) setDragMoved(true);
    scrollContainerRef.current.scrollLeft = scrollLeftPos - walk;
  };

  useEffect(() => {
    async function loadData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        const { data: profile } = await supabase.from("profiles").select("role, profile_id").eq("id", user.id).single();
        if (profile) {
          setUserRole(profile.role);
          // If Member, fetch only their households. If Admin/Encoder, fetch all.
          let hhQuery = supabase.from("households").select("id, head_of_family").order("head_of_family");
          if (profile.role === "Member") {
            hhQuery = hhQuery.eq("registered_by", profile.profile_id);
          }
          const { data: hhData } = await hhQuery;
          setHouseholds(hhData || []);

          // Fetch pets for vaccine scheduling
          let petsQuery = supabase.from("pets").select("id, name, image_url").neq("status", "Deceased");
          if (profile.role === "Member" && hhData && hhData.length > 0) {
            const hhIds = hhData.map((h: any) => h.id);
            petsQuery = petsQuery.in("household_id", hhIds);
          }
          const { data: petsData } = await petsQuery;
          setPets(petsData || []);
        }
      }
    }
    loadData();
  }, []);

  const uploadImage = async (file: File, petId: string): Promise<string> => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${petId}-${Date.now()}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from("pet-photos")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: true,
      });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from("pet-photos")
      .getPublicUrl(fileName);

    return publicUrl;
  };

  const handlePetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const id = "CAR-P" + Math.floor(1000 + Math.random() * 9000);
      let imageUrl = null;

      if (registerImageFile) {
        imageUrl = await uploadImage(registerImageFile, id);
      }

      const { error } = await supabase.from("pets").insert({
        id,
        name: petForm.name,
        species: petForm.species,
        breed: petForm.breed,
        gender: petForm.gender,
        household_id: petForm.household_id,
        image_url: imageUrl,
        status: "Pending Approval", // Sent for approval
      });
      if (error) throw error;
      toast.success("Pet registration request submitted for approval!");
      setPetForm({ name: "", species: "", breed: "", gender: "", household_id: "" });
      setRegisterImageFile(null);
      setRegisterImagePreview("");
    } catch (err: any) {
      console.error(err);
      toast.error("Error submitting pet request: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVaxSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const status = vaxForm.is_vaccinated_already === "yes" ? "Pending Approval" : "Scheduled";
      
      const { error } = await supabase.from("vaccination_records").insert({
        pet_id: vaxForm.pet_id,
        vaccine_type: vaxForm.vaccine_type,
        status: status,
        date_administered: vaxForm.is_vaccinated_already === "yes" ? vaxForm.date_administered : null,
        expiration_date: vaxForm.is_vaccinated_already === "yes" ? vaxForm.expiration_date : null,
        scheduled_date: vaxForm.is_vaccinated_already === "no" ? vaxForm.scheduled_date : null,
        administered_by: vaxForm.is_vaccinated_already === "yes" ? vaxForm.administered_by : null,
      });

      if (error) throw error;

      toast.success(status === "Scheduled" ? "Vaccination schedule requested!" : "Vaccination record submitted for approval!");
      setVaxForm({ pet_id: "", vaccine_type: "Anti-Rabies", is_vaccinated_already: "yes", date_administered: "", expiration_date: "", scheduled_date: "", administered_by: "" });
    } catch (err: any) {
      console.error(err);
      toast.error("Error submitting vaccination request: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
      {cropImageSrc && (
        <ImageCropper
          imageSrc={cropImageSrc}
          onCropComplete={(croppedFile) => {
            if (cropType === "register") {
              setRegisterImageFile(croppedFile);
              setRegisterImagePreview(URL.createObjectURL(croppedFile));
            }
            setCropImageSrc("");
            setCropType(null);
          }}
          onCancel={() => {
            setCropImageSrc("");
            setCropType(null);
          }}
        />
      )}
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Appointments & Scheduler</h1>
        <p className="text-white/60 mt-1">Book an appointment at Pawhaus Vet Clinic or submit registration requests.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* Left Column: Native Clinic UI */}
        <Card className="bg-white/[0.03] border-white/10 overflow-hidden flex flex-col h-full justify-between">
          <div className="relative h-48 w-full bg-gradient-to-br from-brand/80 to-[#0a1f10] overflow-hidden rounded-t-xl">
            <div className="absolute inset-0 bg-black/40" />
            {/* Abstract paw background pattern */}
            <PawPrint size={180} className="absolute -bottom-10 -right-10 text-white/5 -rotate-12" />
            <div className="absolute top-4 right-6">
              <span className="text-white/50 text-xs tracking-widest uppercase font-medium">In collaboration with PAWSPORT</span>
            </div>
            <div className="absolute bottom-4 left-6">
              <h2 className="text-3xl font-extrabold text-white tracking-wide flex items-center gap-3">
                <Stethoscope className="text-brand-light" size={28} />
                PAWHAUS
              </h2>
              <p className="text-brand-light font-medium tracking-widest text-sm uppercase mt-1">Veterinary Clinic</p>
            </div>
          </div>
          
          <CardContent className="p-6 space-y-8 flex-1 flex flex-col">
            <div className="space-y-6">
              <p className="text-white/80 text-base leading-relaxed">
                Paw Haus Veterinary Clinic provides comprehensive care for your furry family members right in the heart of the community. From routine check-ups to urgent treatments, our experienced team ensures your pets live happy, healthy lives.
              </p>
              
              <div className="flex flex-col gap-4 pt-2 text-[15px]">
                <div className="flex items-center gap-4 text-white/80">
                  <MapPin size={18} className="text-brand shrink-0" />
                  <span>123 Chino Roces Ave, Makati City</span>
                </div>
                <div className="flex items-center gap-4 text-white/80">
                  <Clock size={18} className="text-brand shrink-0" />
                  <span>Mon-Sun: 8:00 AM - 7:00 PM (Emergency 24/7)</span>
                </div>
                <div className="flex items-center gap-4 text-white/80">
                  <Phone size={18} className="text-brand shrink-0" />
                  <span>(02) 8123-4567 / 0917-123-PAWS</span>
                </div>
                <div className="flex items-center gap-4 text-white/80">
                  <Globe size={18} className="text-brand shrink-0" />
                  <a href="https://pawhaus.my.canva.site/" target="_blank" rel="noreferrer" className="hover:text-brand transition-colors hover:underline">
                    pawhaus.my.canva.site
                  </a>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-8 mt-auto">
              <h3 className="text-xl font-semibold text-white mb-5">Our Services</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                  <div className="bg-medical-blue/20 p-2.5 rounded-lg shrink-0">
                    <Syringe size={20} className="text-medical-blue-light" />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-medium text-white/90">Vaccines & Control</h4>
                    <p className="text-xs text-white/50 leading-relaxed mt-1">Anti-rabies, deworming & parasite control</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                  <div className="bg-amber-500/20 p-2.5 rounded-lg shrink-0">
                    <Stethoscope size={20} className="text-amber-400" />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-medium text-white/90">Routine Check-ups</h4>
                    <p className="text-xs text-white/50 leading-relaxed mt-1">General wellness and dental care</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                  <div className="bg-purple-500/20 p-2.5 rounded-lg shrink-0">
                    <Microscope size={20} className="text-purple-400" />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-medium text-white/90">Lab & Imaging</h4>
                    <p className="text-xs text-white/50 leading-relaxed mt-1">X-rays, blood tests, and diagnostics</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                  <div className="bg-rose-500/20 p-2.5 rounded-lg shrink-0">
                    <Activity size={20} className="text-rose-400" />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-medium text-white/90">Urgent Treatment</h4>
                    <p className="text-xs text-white/50 leading-relaxed mt-1">Surgeries and emergency care</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors sm:col-span-2">
                  <div className="bg-emerald-500/20 p-2.5 rounded-lg shrink-0">
                    <Pill size={20} className="text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-medium text-white/90">On-site Pharmacy</h4>
                    <p className="text-xs text-white/50 leading-relaxed mt-1">Prescriptions, vitamins, and specialized pet food</p>
                  </div>
                </div>

              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Request Forms */}
        <Card className="bg-white/[0.03] border-white/10 h-fit flex flex-col overflow-hidden">
          <div className="relative h-48 w-full bg-gradient-to-bl from-brand/80 to-[#0a1f10] border-b border-white/10 overflow-hidden rounded-t-xl">
            <div className="absolute inset-0 bg-black/40" />
            <CalendarIcon size={180} className="absolute -bottom-10 -right-10 text-white/5 -rotate-12" />
            <div className="absolute bottom-4 left-6">
              <h2 className="text-3xl font-extrabold text-white tracking-wide flex items-center gap-3">
                <CalendarIcon className="text-brand-light" size={28} />
                SUBMIT A REQUEST
              </h2>
              <p className="text-brand-light font-medium tracking-widest text-sm uppercase mt-1">Skip the wait and queue up for approval.</p>
            </div>
          </div>
          <CardContent className="p-6">
            
            {/* Custom Tabs */}
            <div className="flex gap-2 mb-8 bg-black/20 p-1 rounded-lg border border-white/5">
              <button
                onClick={() => setActiveTab("pet")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all ${activeTab === "pet" ? "bg-white/10 text-white shadow-sm" : "text-white/50 hover:text-white/80 hover:bg-white/5"}`}
              >
                <PawPrint size={16} />
                Register a Pet
              </button>
              <button
                onClick={() => setActiveTab("vaccine")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all ${activeTab === "vaccine" ? "bg-white/10 text-white shadow-sm" : "text-white/50 hover:text-white/80 hover:bg-white/5"}`}
              >
                <Syringe size={16} />
                Schedule Vaccine
              </button>
            </div>

            {/* Pet Form */}
            {activeTab === "pet" && (
              <form onSubmit={handlePetSubmit} className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                <div className="space-y-2">
                  <Label className="text-white/80 font-medium">Pet Photo</Label>
                  <div className="flex items-center gap-4">
                    {registerImagePreview ? (
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-white/10 bg-zinc-950 shrink-0 group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={registerImagePreview}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setCropType("register");
                              setCropImageSrc(registerImagePreview);
                            }}
                            className="p-1.5 hover:bg-white/20 rounded-md text-white transition-colors"
                            title="Crop Image"
                          >
                            <Crop size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRegisterImageFile(null);
                              setRegisterImagePreview("");
                            }}
                            className="p-1.5 hover:bg-white/20 rounded-md text-destructive transition-colors"
                            title="Remove Image"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label
                        htmlFor="register-photo-upload"
                        className="w-20 h-20 rounded-lg border border-dashed border-white/20 hover:border-brand/40 bg-white/5 hover:bg-white/10 flex flex-col items-center justify-center text-white/40 hover:text-white/70 cursor-pointer transition-colors shrink-0"
                      >
                        <Camera size={20} />
                        <span className="text-[10px] mt-1">Upload</span>
                        <input
                          type="file"
                          id="register-photo-upload"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setCropType("register");
                              setCropImageSrc(URL.createObjectURL(file));
                              e.target.value = "";
                            }
                          }}
                        />
                      </label>
                    )}
                    <div className="text-xs text-white/40 space-y-1">
                      <p className="font-medium text-white/60">Upload a pet image</p>
                      <p>Support format: PNG, JPG, JPEG, WEBP.</p>
                      <p>Recommended square aspect ratio.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-white/80 font-medium">Pet Name</Label>
                  <Input required placeholder="e.g. Siopao" className="border-white/10 bg-white/5 text-white h-11 focus-visible:ring-brand focus-visible:border-brand transition-all" value={petForm.name} onChange={e => setPetForm({...petForm, name: e.target.value})} />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-white/80 font-medium">Species</Label>
                    <Select value={petForm.species} onValueChange={v => setPetForm({...petForm, species: v || ""})} required>
                      <SelectTrigger className="w-full border-white/10 bg-white/5 text-white h-11 focus:ring-brand focus:border-brand transition-all">
                        <SelectValue placeholder="Select species" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0f2a16] border-white/10 text-white">
                        <SelectItem value="Dog">Dog</SelectItem>
                        <SelectItem value="Cat">Cat</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white/80 font-medium">Gender</Label>
                    <Select value={petForm.gender} onValueChange={v => setPetForm({...petForm, gender: v || ""})} required>
                      <SelectTrigger className="w-full border-white/10 bg-white/5 text-white h-11 focus:ring-brand focus:border-brand transition-all">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0f2a16] border-white/10 text-white">
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-white/80 font-medium">Breed (Optional)</Label>
                  <Input placeholder="e.g. Siamese" className="border-white/10 bg-white/5 text-white h-11 focus-visible:ring-brand focus-visible:border-brand transition-all" value={petForm.breed} onChange={e => setPetForm({...petForm, breed: e.target.value})} />
                </div>

                <div className="space-y-2">
                  <Label className="text-white/80 font-medium">Select Household</Label>
                  <Select value={petForm.household_id} onValueChange={v => setPetForm({...petForm, household_id: v || ""})} required>
                    <SelectTrigger className="w-full border-white/10 bg-white/5 text-white h-11 focus:ring-brand focus:border-brand transition-all">
                        <SelectValue placeholder="Choose household" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0f2a16] border-white/10 text-white max-h-64">
                      {households.map((hh) => (
                        <SelectItem key={hh.id} value={hh.id}>{hh.head_of_family}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button disabled={submitting} type="submit" className="w-full bg-brand text-white hover:bg-brand-light mt-6 py-6 text-lg font-bold shadow-lg shadow-brand/20">
                  {submitting ? "Submitting..." : "Submit for Approval"}
                </Button>
              </form>
            )}

            {/* Vaccine Form */}
            {activeTab === "vaccine" && (
              <form onSubmit={handleVaxSubmit} className="space-y-6 animate-in slide-in-from-left-4 duration-300">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-white/80 font-medium">Select Pet</Label>
                    <div className="relative w-48">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-white/50" />
                      <Input 
                        placeholder="Search pets..." 
                        className="h-9 pl-9 bg-white/5 border-white/10 text-xs text-white"
                        value={petSearch}
                        onChange={(e) => setPetSearch(e.target.value)}
                      />
                    </div>
                  </div>
                  <div 
                    ref={scrollContainerRef}
                    onMouseDown={handleMouseDown}
                    onMouseLeave={handleMouseLeave}
                    onMouseUp={handleMouseUp}
                    onMouseMove={handleMouseMove}
                    className={`flex overflow-x-auto gap-3 pb-2 hide-scrollbar select-none ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
                  >
                    {filteredPets.length === 0 ? (
                       <div className="text-white/40 text-sm py-4 w-full text-center bg-white/5 rounded-lg border border-dashed border-white/10">No pets found</div>
                    ) : (
                       filteredPets.map(pet => (
                         <button 
                           type="button"
                           key={pet.id} 
                           onClick={(e) => {
                             if (dragMoved) {
                               e.preventDefault();
                               e.stopPropagation();
                               return;
                             }
                             setVaxForm({...vaxForm, pet_id: pet.id});
                           }}
                           className={`shrink-0 relative flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${vaxForm.pet_id === pet.id ? 'bg-brand/20 border-brand' : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10'}`}
                           style={{ width: '100px' }}
                         >
                           <div className="w-14 h-14 rounded-full overflow-hidden bg-black/40 border border-white/10 shrink-0">
                             {pet.image_url ? (
                               <img src={pet.image_url} alt={pet.name} className="w-full h-full object-cover" />
                             ) : (
                               <div className="w-full h-full flex items-center justify-center">
                                  <PawPrint size={24} className="text-white/20" />
                               </div>
                             )}
                           </div>
                           <span className="text-sm font-medium text-white truncate w-full text-center">{pet.name}</span>
                           {vaxForm.pet_id === pet.id && (
                             <div className="absolute top-1 right-1 bg-brand text-white rounded-full p-0.5">
                               <Check size={12} />
                             </div>
                           )}
                         </button>
                       ))
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-white/80 font-medium">Vaccine Type</Label>
                    <Input required placeholder="e.g. Anti-Rabies" className="border-white/10 bg-white/5 text-white h-11 focus-visible:ring-brand focus-visible:border-brand transition-all" value={vaxForm.vaccine_type} onChange={e => setVaxForm({...vaxForm, vaccine_type: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white/80 font-medium">Administered By (Optional)</Label>
                    <Input placeholder="e.g. Dr. Juan Reyes" className="border-white/10 bg-white/5 text-white h-11 focus-visible:ring-brand focus-visible:border-brand transition-all" value={vaxForm.administered_by} onChange={e => setVaxForm({...vaxForm, administered_by: e.target.value})} />
                  </div>
                </div>

                <div className="space-y-4 p-5 bg-white/[0.02] border border-white/5 rounded-xl shadow-inner mt-4">
                  <Label className="text-white/90 font-medium text-base">Is the pet vaccinated already?</Label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-white/5 transition-colors">
                      <input type="radio" name="vaccinated" value="yes" checked={vaxForm.is_vaccinated_already === "yes"} onChange={() => setVaxForm({...vaxForm, is_vaccinated_already: "yes"})} className="accent-brand w-4 h-4" />
                      <span className="text-white/80 font-medium">Yes, log existing</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-white/5 transition-colors">
                      <input type="radio" name="vaccinated" value="no" checked={vaxForm.is_vaccinated_already === "no"} onChange={() => setVaxForm({...vaxForm, is_vaccinated_already: "no"})} className="accent-brand w-4 h-4" />
                      <span className="text-white/80 font-medium">No, schedule it</span>
                    </label>
                  </div>
                </div>

                {vaxForm.is_vaccinated_already === "yes" ? (
                  <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-white/80 font-medium">Date Administered</Label>
                        <Input required type="date" className="border-white/10 bg-white/5 text-white h-11 focus-visible:ring-brand focus-visible:border-brand transition-all [color-scheme:dark]" value={vaxForm.date_administered} onChange={e => setVaxForm({...vaxForm, date_administered: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-white/80 font-medium">Expiration Date</Label>
                        <Input required type="date" className="border-white/10 bg-white/5 text-white h-11 focus-visible:ring-brand focus-visible:border-brand transition-all [color-scheme:dark]" value={vaxForm.expiration_date} onChange={e => setVaxForm({...vaxForm, expiration_date: e.target.value})} />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 animate-in fade-in zoom-in-95 duration-200">
                    <Label className="text-white/80 font-medium">Preferred Schedule Date</Label>
                    <Input required type="date" className="border-white/10 bg-white/5 text-white h-11 focus-visible:ring-brand focus-visible:border-brand transition-all [color-scheme:dark]" value={vaxForm.scheduled_date} onChange={e => setVaxForm({...vaxForm, scheduled_date: e.target.value})} />
                  </div>
                )}

                <Button disabled={submitting} type="submit" className="w-full bg-medical-blue text-white hover:bg-medical-blue-light mt-8 py-6 text-lg font-bold shadow-lg shadow-medical-blue/20">
                  {submitting ? "Submitting..." : (vaxForm.is_vaccinated_already === "yes" ? "Submit Record for Approval" : "Request Schedule")}
                </Button>
              </form>
            )}

          </CardContent>
        </Card>
      </div>
    </div>
  );
}
