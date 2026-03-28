CREATE TABLE "FoodNutrient" (
	"foodId" uuid NOT NULL,
	"nutrientId" uuid NOT NULL,
	"amount" numeric NOT NULL,
	CONSTRAINT "FoodNutrient_foodId_nutrientId_pk" PRIMARY KEY("foodId","nutrientId")
);
--> statement-breakpoint
CREATE TABLE "Food" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"category" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "Nutrient" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"unit" text NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "FoodNutrient" ADD CONSTRAINT "FoodNutrient_foodId_Food_id_fk" FOREIGN KEY ("foodId") REFERENCES "public"."Food"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "FoodNutrient" ADD CONSTRAINT "FoodNutrient_nutrientId_Nutrient_id_fk" FOREIGN KEY ("nutrientId") REFERENCES "public"."Nutrient"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "FoodNutrient_nutrientId_amount_idx" ON "FoodNutrient" USING btree ("nutrientId","amount");--> statement-breakpoint
CREATE UNIQUE INDEX "Nutrient_name_key" ON "Nutrient" USING btree ("name");