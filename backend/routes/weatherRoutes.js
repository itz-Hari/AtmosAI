  import { Router } from "express";
  const router=Router(), BASE="https://api.openweathermap.org/data/2.5";
  async function getData(endpoint,city,key){
    const url=new URL(`${BASE}/${endpoint}`);url.searchParams.set("q",city);url.searchParams.set("appid",key);url.searchParams.set("units","metric");
    const response=await fetch(url),data=await response.json();
    if(!response.ok){const e=new Error(data.message||"Weather request failed");e.status=response.status===404?404:502;throw e;}
    return data;
  }
  router.get("/",async(req,res)=>{
    const city=String(req.query.city||"").trim(),key=process.env.WEATHER_API_KEY;
    if(!city)return res.status(400).json({error:"Please provide a city name."});
    if(!key)return res.status(503).json({error:"Weather API is not configured. Add WEATHER_API_KEY to backend/.env."});
    try{
      const [current,raw]=await Promise.all([getData("weather",city,key),getData("forecast",city,key)]);
      const groups=new Map();
      for(const item of raw.list||[]){const date=item.dt_txt.slice(0,10);if(!groups.has(date))groups.set(date,[]);groups.get(date).push(item);}
      const forecast=[...groups.entries()].slice(0,5).map(([date,items])=>{
        const noon=items.find(x=>x.dt_txt.includes("12:00:00"))||items[Math.floor(items.length/2)];
        const temps=items.map(x=>x.main.temp);
        return {date,day:new Date(`${date}T12:00:00`).toLocaleDateString("en-US",{weekday:"short"}),min:Math.min(...temps),max:Math.max(...temps),icon:noon.weather?.[0]?.icon||"01d",description:noon.weather?.[0]?.description||"Forecast"};
      });
      res.json({current,forecast});
    }catch(e){res.status(e.status||502).json({error:e.status===404?"Bro.. even Google can't find that city (City not found). Check the spelling and try again.":"Couldn't retrieve weather right now. Please try again."});}
  });
  export default router;