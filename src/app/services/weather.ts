import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class WeatherService {

  weatherAPIKey: any = '84c61f1846227dfa40d0c68d210acd7d';

  constructor(private http: HttpClient) { }


  getWeather(city: string) {
    return this.http.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${this.weatherAPIKey}&units=metric`
    );
  }
}
