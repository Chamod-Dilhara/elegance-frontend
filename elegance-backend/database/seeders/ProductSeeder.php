<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Product; // මේක උඩින් දාන්න අමතක කරන්න එපා

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            ['name' => 'Aether Tech Hoodie', 'price' => '$120.00', 'image_url' => 'https://images.unsplash.com/photo-1521577352947-9bb58764b69a?q=80&w=600&auto=format&fit=crop', 'category' => 'Streetwear'],
            ['name' => 'Eclipse Structured Blazer', 'price' => '$180.00', 'image_url' => 'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?q=80&w=600&auto=format&fit=crop', 'category' => 'Formal'],
            ['name' => 'Velocity Minimal Sneakers', 'price' => '$95.00', 'image_url' => 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=600&auto=format&fit=crop', 'category' => 'Accessories'],
            ['name' => 'Urban Oversized Tee', 'price' => '$65.00', 'image_url' => 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=600&auto=format&fit=crop', 'category' => 'Streetwear'],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}