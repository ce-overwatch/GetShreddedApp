"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { toast } from "sonner";
import { Bell, Download, Loader2, LogOut, ShieldX, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { useNotifications } from "@/hooks/useNotifications";
import { updateProfileSchema, type UpdateProfileInput, type ProfileData } from "@/lib/types/profile";

async function fetchProfile(): Promise<ProfileData> {
  const res = await fetch("/api/profile");
  const json = await res.json();
  if (!json.success) throw new Error(json.error);
  return json.data;
}

async function patchProfile(data: UpdateProfileInput) {
  const res = await fetch("/api/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error);
  return json.data;
}

const COACHING_TONES = [
  { value: "SCIENCE_COACH", label: "Science Coach", desc: "Evidence-based, analytical" },
  { value: "MOTIVATIONAL_TRAINER", label: "Motivational Trainer", desc: "Energetic, encouraging" },
  { value: "CALM_MENTOR", label: "Calm Mentor", desc: "Supportive, patient" },
] as const;

export function ProfilePage() {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
  });

  const toneMutation = useMutation({
    mutationFn: patchProfile,
    onSuccess: () => {
      toast.success("Coaching tone updated");
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update");
    },
  });

  const exportMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/account/export");
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error ?? "Failed to export");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `getshreddedapp-data-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },
    onSuccess: () => {
      toast.success("Data exported successfully");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to export data");
    },
  });

  const invalidateSessionsMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/account/invalidate-sessions", { method: "POST" });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    onSuccess: () => {
      signOut({ callbackUrl: "/login" });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to invalidate sessions");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/account", { method: "DELETE" });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    onSuccess: () => {
      signOut({ callbackUrl: "/login" });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to delete account");
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>
        <Skeleton className="h-px w-full" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          {error instanceof Error ? error.message : "Failed to load profile"}
        </p>
      </div>
    );
  }

  const initials = data.user.name
    ? data.user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : data.user.email[0].toUpperCase();

  return (
    <div className="space-y-6" data-testid="profile-page">
      {/* User Info */}
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarFallback className="text-lg">{initials}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-xl font-bold">{data.user.name || "User"}</h1>
          <p className="text-sm text-muted-foreground">{data.user.email}</p>
          <p className="text-xs text-muted-foreground">
            Member since {new Date(data.user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </p>
        </div>
      </div>

      <Separator />

      {/* Physical Stats */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Physical Stats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <StatItem label="Height" value={data.profile.height ? `${data.profile.height} cm` : "—"} />
            <StatItem label="Weight" value={
              data.latestHealth?.weight
                ? `${data.latestHealth.weight} kg`
                : data.profile.weight
                  ? `${data.profile.weight} kg`
                  : "—"
            } />
            <StatItem label="Body Fat" value={
              data.latestHealth?.bodyFat
                ? `${data.latestHealth.bodyFat}%`
                : data.profile.bodyFat
                  ? `${data.profile.bodyFat}%`
                  : "—"
            } />
            <StatItem label="Age" value={data.profile.age ? `${data.profile.age}` : "—"} />
          </div>
        </CardContent>
      </Card>

      {/* Goals — Editable */}
      <GoalsCard
        targetBodyFat={data.profile.targetBodyFat}
        targetWeight={data.profile.targetWeight}
      />

      {/* Coaching Tone */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Coaching Tone</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {COACHING_TONES.map((tone) => (
            <button
              key={tone.value}
              className={`flex w-full items-center justify-between rounded-md border p-3 text-left text-sm transition-colors ${
                data.profile.coachingTone === tone.value
                  ? "border-primary bg-primary/5"
                  : "hover:bg-muted/50"
              }`}
              onClick={() => toneMutation.mutate({ coachingTone: tone.value })}
              disabled={toneMutation.isPending}
            >
              <div>
                <span className="font-medium">{tone.label}</span>
                <p className="text-xs text-muted-foreground">{tone.desc}</p>
              </div>
              {data.profile.coachingTone === tone.value && (
                <span className="text-xs font-medium text-primary">Active</span>
              )}
            </button>
          ))}
        </CardContent>
      </Card>

      {/* Notifications */}
      <NotificationsCard />

      {/* Program Summary */}
      {data.activeProgram && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Program</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-medium">{data.activeProgram.name}</span>
              <span className="text-muted-foreground">
                Week {data.activeProgram.currentWeek} / {data.activeProgram.durationWeeks}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="rounded-md bg-muted/50 p-2">
                <p className="text-xs text-muted-foreground">Calories</p>
                <p className="font-medium">{data.activeProgram.dailyCalories}</p>
              </div>
              <div className="rounded-md bg-muted/50 p-2">
                <p className="text-xs text-muted-foreground">Protein</p>
                <p className="font-medium">{data.activeProgram.proteinGrams}g</p>
              </div>
              <div className="rounded-md bg-muted/50 p-2">
                <p className="text-xs text-muted-foreground">Carbs</p>
                <p className="font-medium">{data.activeProgram.carbsGrams}g</p>
              </div>
              <div className="rounded-md bg-muted/50 p-2">
                <p className="text-xs text-muted-foreground">Fat</p>
                <p className="font-medium">{data.activeProgram.fatGrams}g</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Data & Security */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Data & Security</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => exportMutation.mutate()}
            disabled={exportMutation.isPending}
            data-testid="export-data-button"
          >
            {exportMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Download My Data
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => invalidateSessionsMutation.mutate()}
            disabled={invalidateSessionsMutation.isPending}
            data-testid="sign-out-everywhere-button"
          >
            {invalidateSessionsMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <ShieldX className="mr-2 h-4 w-4" />
            )}
            Sign Out Everywhere
          </Button>
        </CardContent>
      </Card>

      {/* Sign Out */}
      <Button
        variant="outline"
        className="w-full"
        onClick={() => signOut({ callbackUrl: "/login" })}
        data-testid="sign-out-button"
      >
        <LogOut className="mr-2 h-4 w-4" />
        Sign Out
      </Button>

      {/* Delete Account */}
      <Separator />
      <Card className="border-destructive/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-destructive">Delete Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Your account will be deactivated and all health data permanently removed. This cannot be undone.
          </p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                size="sm"
                className="w-full"
                data-testid="delete-account-button"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete all your data including meal logs,
                  workout logs, weekly check-ins, health entries, and your
                  program. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteMutation.mutate()}
                  disabled={deleteMutation.isPending}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-testid="confirm-delete-account"
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Yes, delete my account
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}

function NotificationsCard() {
  const { permission, isSubscribed, isLoading, supported, subscribe, unsubscribe } =
    useNotifications();

  if (!supported) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Notifications</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Morning Plan Summary</p>
              <p className="text-xs text-muted-foreground">
                Daily notification with your targets and workout
              </p>
            </div>
          </div>
          <Switch
            checked={isSubscribed}
            disabled={isLoading || permission === "denied"}
            onCheckedChange={(checked) => {
              if (checked) subscribe();
              else unsubscribe();
            }}
            data-testid="notifications-toggle"
          />
        </div>
        {permission === "denied" && (
          <p className="text-xs text-destructive">
            Notifications are blocked by your browser. Please enable them in your browser settings.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function GoalsCard({
  targetBodyFat,
  targetWeight,
}: {
  targetBodyFat: number | null;
  targetWeight: number | null;
}) {
  const queryClient = useQueryClient();

  const form = useForm<UpdateProfileInput>({
    resolver: standardSchemaResolver(updateProfileSchema),
    defaultValues: {
      targetBodyFat: targetBodyFat ?? undefined,
      targetWeight: targetWeight ?? undefined,
    },
  });

  const mutation = useMutation({
    mutationFn: patchProfile,
    onSuccess: () => {
      toast.success("Goals updated");
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update");
    },
  });

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Goals</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((data) => mutation.mutate(data))}
            className="space-y-3"
          >
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="targetBodyFat"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Target Body Fat (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="targetWeight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Target Weight (kg)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={mutation.isPending || !form.formState.isDirty}
            >
              {mutation.isPending ? (
                <Loader2 className="mr-1 h-3 w-3 animate-spin" />
              ) : null}
              Save Goals
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
