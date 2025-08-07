import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFoodSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Food, InsertFood } from "@shared/schema";
import { z } from "zod";

const formSchema = insertFoodSchema.extend({
  caloriesPerUnit: z.coerce.number().min(0),
  proteinPerUnit: z.coerce.number().min(0),
  carbsPerUnit: z.coerce.number().min(0),
  fatPerUnit: z.coerce.number().min(0),
  fiberPerUnit: z.coerce.number().min(0).optional(),
  sugarPerUnit: z.coerce.number().min(0).optional(),
});

const categories = [
  "fruits", "vegetables", "grains", "protein", "dairy", "nuts", "beverages", "snacks", "other"
];

const iconOptions = [
  { class: "fas fa-apple-alt", color: "red", label: "Apple" },
  { class: "fas fa-carrot", color: "orange", label: "Carrot" },
  { class: "fas fa-leaf", color: "green", label: "Leaf" },
  { class: "fas fa-seedling", color: "green", label: "Seedling" },
  { class: "fas fa-fish", color: "blue", label: "Fish" },
  { class: "fas fa-drumstick-bite", color: "orange", label: "Chicken" },
  { class: "fas fa-egg", color: "yellow", label: "Egg" },
  { class: "fas fa-cheese", color: "yellow", label: "Cheese" },
  { class: "fas fa-bread-slice", color: "orange", label: "Bread" },
  { class: "fas fa-bowl-rice", color: "yellow", label: "Rice" },
  { class: "fas fa-coffee", color: "brown", label: "Coffee" },
  { class: "fas fa-tint", color: "blue", label: "Water" },
];

export default function FoodDatabase() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: foods = [], isLoading } = useQuery<Food[]>({
    queryKey: searchQuery ? ['/api/foods/search', { q: searchQuery }] : ['/api/foods'],
    queryFn: async ({ queryKey }) => {
      const url = searchQuery ? `/api/foods/search?q=${encodeURIComponent(searchQuery)}` : '/api/foods';
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch foods');
      return response.json();
    },
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      category: "other",
      caloriesPerUnit: 0,
      proteinPerUnit: 0,
      carbsPerUnit: 0,
      fatPerUnit: 0,
      fiberPerUnit: 0,
      sugarPerUnit: 0,
      unit: "",
      iconClass: "fas fa-utensils",
      iconColor: "gray",
    },
  });

  const addFoodMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      await apiRequest("POST", "/api/foods", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/foods"] });
      setIsAddModalOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Food item has been added to the database.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add food item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getIconColor = (color: string) => {
    const colorMap: Record<string, string> = {
      red: "text-red-500",
      orange: "text-orange-500",
      yellow: "text-yellow-600",
      green: "text-green-500",
      blue: "text-blue-500",
      purple: "text-purple-500",
      pink: "text-pink-500",
      brown: "text-amber-700",
      gray: "text-gray-500",
    };
    return colorMap[color] || "text-gray-500";
  };

  const getBgColor = (color: string) => {
    const colorMap: Record<string, string> = {
      red: "bg-red-100",
      orange: "bg-orange-100",
      yellow: "bg-yellow-100",
      green: "bg-green-100",
      blue: "bg-blue-100",
      purple: "bg-purple-100",
      pink: "bg-pink-100",
      brown: "bg-amber-100",
      gray: "bg-gray-100",
    };
    return colorMap[color] || "bg-gray-100";
  };

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    addFoodMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Food Database</h2>
              <p className="text-gray-500 mt-1">Browse and manage your food database</p>
            </div>
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-white hover:bg-primary/90">
                  <i className="fas fa-plus mr-2"></i>
                  Add Food
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Food</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="e.g., Banana" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {categories.map((category) => (
                                  <SelectItem key={category} value={category}>
                                    {category.charAt(0).toUpperCase() + category.slice(1)}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="unit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Unit</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g., 1 medium, 100g, 1 cup" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="caloriesPerUnit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Calories</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} placeholder="0" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="proteinPerUnit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Protein (g)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" {...field} placeholder="0" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="carbsPerUnit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Carbs (g)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" {...field} placeholder="0" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="fatPerUnit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Fat (g)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" {...field} placeholder="0" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="fiberPerUnit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Fiber (g)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" {...field} placeholder="0" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="sugarPerUnit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Sugar (g)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.1" {...field} placeholder="0" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="flex justify-end space-x-4">
                      <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={addFoodMutation.isPending}>
                        {addFoodMutation.isPending ? "Adding..." : "Add Food"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <div className="p-6">
        {/* Search */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="relative">
              <i className="fas fa-search absolute left-3 top-3 text-gray-400"></i>
              <Input
                type="text"
                placeholder="Search foods..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Food List */}
        <Card>
          <CardHeader>
            <CardTitle>
              Food Items ({foods.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              {isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 8 }, (_, i) => (
                    <div key={i} className="animate-pulse p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {foods.map((food) => (
                    <div
                      key={food.id}
                      className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 ${getBgColor(food.iconColor || 'gray')} rounded-lg flex items-center justify-center`}>
                          <i className={`${food.iconClass || 'fas fa-utensils'} ${getIconColor(food.iconColor || 'gray')}`}></i>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{food.name}</p>
                          <p className="text-sm text-gray-500">
                            {food.unit} • {Math.round(food.caloriesPerUnit)} cal • {food.category}
                          </p>
                          <p className="text-xs text-gray-400">
                            P: {Math.round(food.proteinPerUnit)}g • 
                            C: {Math.round(food.carbsPerUnit)}g • 
                            F: {Math.round(food.fatPerUnit)}g
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {foods.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      <i className="fas fa-utensils text-4xl mb-4"></i>
                      <p className="text-lg font-medium">No foods found</p>
                      <p className="text-sm">Try adjusting your search terms</p>
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
