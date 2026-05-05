<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index()
    {
        // Database එකේ තියෙන ඔක්කොම products ටික අරගෙන JSON විදිහට යවනවා
        return response()->json(Product::all());
    }
}