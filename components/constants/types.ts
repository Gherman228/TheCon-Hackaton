// constants/types.ts

export interface Location {
  // Generăm noi ID-ul din index, dar e bine să știm că e string
  id: string; 
  
  name: string;
  address: string;
  
  // În JSON-ul tău ai un obiect coordinates, în poză erau separate. 
  // Păstrăm structura din JSON ca să nu stricăm harta:
  coordinates: {
    lat: number;
    long: number;
  };

  image_url: string;
  
  // În JSON ai 'short_description', în poză 'description'. 
  // Le punem pe ambele ca opționale ca să fii sigur.
  short_description?: string;
  description?: string;
  
  rating: number;
  
  // Lista din poză (enum)
  category?: 'cafenea' | 'restaurant' | 'bar' | 'bistro' | string;
  
  phone?: string;
}