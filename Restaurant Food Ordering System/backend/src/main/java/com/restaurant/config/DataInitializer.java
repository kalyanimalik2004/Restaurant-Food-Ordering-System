package com.restaurant.config;

import com.restaurant.entity.FoodItem;
import com.restaurant.repository.FoodItemRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final FoodItemRepository foodItemRepository;

    public DataInitializer(FoodItemRepository foodItemRepository) {
        this.foodItemRepository = foodItemRepository;
    }

    @Override
    public void run(String... args) {
        if (foodItemRepository.count() == 0) {
            List<FoodItem> sampleFoods = Arrays.asList(
                new FoodItem(
                    "Margherita Pizza",
                    "Classic delight with 100% real mozzarella cheese and fresh basil on hand-stretched crust.",
                    199.0,
                    "Pizza",
                    "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&auto=format&fit=crop&q=80",
                    true
                ),
                new FoodItem(
                    "Chicken Pizza",
                    "Loaded with succulent grilled chicken chunks, sliced bell peppers, red onions, and mozzarella.",
                    299.0,
                    "Pizza",
                    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&auto=format&fit=crop&q=80",
                    true
                ),
                new FoodItem(
                    "Veg Burger",
                    "Crispy seasoned vegetable patty layered with fresh lettuce, sliced tomatoes, and creamy herb mayo.",
                    149.0,
                    "Burger",
                    "https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&auto=format&fit=crop&q=80",
                    true
                ),
                new FoodItem(
                    "Chicken Burger",
                    "Juicy grilled chicken fillet with crisp lettuce, melted cheese slice, and signature barbecue sauce.",
                    199.0,
                    "Burger",
                    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=80",
                    true
                ),
                new FoodItem(
                    "French Fries",
                    "Crispy golden french fries dusted with fine sea salt, served with garlic dip and ketchup.",
                    119.0,
                    "Appetizers",
                    "https://images.unsplash.com/photo-1576107232684-1279f3908594?w=500&auto=format&fit=crop&q=80",
                    true
                ),
                new FoodItem(
                    "Paneer Butter Masala",
                    "Tender cottage cheese cubes simmered in a rich, buttery, spiced tomato-cashew gravy.",
                    249.0,
                    "Main Course",
                    "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500&auto=format&fit=crop&q=80",
                    true
                ),
                new FoodItem(
                    "Chicken Biryani",
                    "Authentic Hyderabadi dum biryani cooked with marinated chicken, saffron basmati rice, and mint.",
                    299.0,
                    "Main Course",
                    "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&auto=format&fit=crop&q=80",
                    true
                ),
                new FoodItem(
                    "Cold Coffee",
                    "Refreshing chilled blended espresso coffee with whole milk, vanilla ice cream, and chocolate syrup.",
                    129.0,
                    "Drinks",
                    "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=500&auto=format&fit=crop&q=80",
                    true
                ),
                new FoodItem(
                    "Coke (500ml)",
                    "Classic chilled Coca-Cola carbonated soft drink served ice cold.",
                    49.0,
                    "Drinks",
                    "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&auto=format&fit=crop&q=80",
                    true
                ),
                new FoodItem(
                    "Chocolate Brownie",
                    "Warm, rich fudge brownie topped with dark chocolate ganache and roasted walnuts.",
                    159.0,
                    "Dessert",
                    "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&auto=format&fit=crop&q=80",
                    true
                ),
                new FoodItem(
                    "Farmhouse Pizza",
                    "Loaded with crunchy bell peppers, sweet corn, button mushrooms, and ripe tomatoes.",
                    249.0,
                    "Pizza",
                    "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=80",
                    true
                ),
                new FoodItem(
                    "Gulab Jamun (2 Pcs)",
                    "Traditional soft golden milk dumplings soaked in fragrant cardamom and saffron syrup.",
                    99.0,
                    "Dessert",
                    "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&auto=format&fit=crop&q=80",
                    true
                )
            );

            foodItemRepository.saveAll(sampleFoods);
            System.out.println(">>> Sample food items successfully seeded into restaurant_db database! (" + sampleFoods.size() + " items)");
        }
    }
}
