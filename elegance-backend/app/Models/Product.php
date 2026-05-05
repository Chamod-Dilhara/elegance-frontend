<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    // මේ පේළිය අලුතින් එකතු කරන්න
    protected $fillable = ['name', 'price', 'image_url', 'category']; 
}