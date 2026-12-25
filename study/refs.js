const bibliography={
'GIS, trí tuệ nhân tạo và học tăng cường':[
'macaodha/geo_prior|Xác suất xuất hiện theo địa lý',
'inaturalist/inatGeoModelTraining|Huấn luyện mô hình phân bố',
'inaturalist/inatVisionAPI|API thị giác và vị trí',
'inaturalist/model-files|Mô hình mẫu công khai',
'inaturalist/inaturalist-open-data|Quan sát cộng đồng',
'torchgeo/torchgeo|Dữ liệu học sâu viễn thám',
'microsoft/whales|Học chủ động trên ảnh vệ tinh',
'1e12Leon/RemoteReasoner|Suy luận không gian bằng RL',
'feizhao19/RapidResponseAgent|Kiến trúc phân tích thiên tai',
'rvalavi/blockCV|Kiểm định theo khối không gian'],
'Học từ đánh giá và lựa chọn của con người':[
'cleanlab/cleanlab|CROWDLAB và chất lượng nhãn',
'Toloka/crowd-kit|Dawid-Skene và GLAD',
'HumanCompatibleAI/learning-from-human-preferences|Học phần thưởng từ so sánh cặp',
'VowpalWabbit/vowpal_wabbit|Bandit theo bối cảnh',
'VowpalWabbit/estimators|Đánh giá chính sách từ nhật ký',
'https://aws.amazon.com/vi/what-is/reinforcement-learning-from-human-feedback/|AWS · Giới thiệu RLHF'],
'AI nông nghiệp và dự án Cocoleaf':[
'cryptofundsasia-code/Cocoleaf|Quét lá dừa và phân đoạn',
'cryptofundsasia-code/cocomap|Dữ liệu WebGIS sử dụng trên trang',
'burgerdrummer/pytorch-lightning-multimodal-agri|Kết hợp ảnh và thời tiết',
'ayushgade06/agroguard|Bản đồ cảnh báo',
'itsmekhang/crop-health-monitoring|Nhận dạng và quy tắc môi trường',
'bzbradford/cpn-crop-risk-tool|Mô hình nguy cơ mùa vụ',
'WUR-AI/NUE_PCSE-Gym|Mô phỏng quản lý đạm'],
'Định vị và dữ liệu nền GIS':[
'maxmind/GeoIP2-python|Tra cứu GeoIP phía máy chủ',
'postgis/postgis|Truy vấn không gian','uber/h3|Ô lưới lục giác',
'geopandas/geopandas|Phân tích vector','rasterio/rasterio|Xử lý raster',
'maplibre/maplibre-gl-js|Hiển thị bản đồ vector','OSGeo/gdal|Chuyển đổi dữ liệu',
'Leaflet/Leaflet|Thư viện bản đồ dùng trong demo',
'lamngockhuong/vietnam-3d-map|Ranh giới tham khảo',
'https://isric.org/explore/soilgrids/|SoilGrids · Thổ nhưỡng',
'https://open-meteo.com/|Open-Meteo · Thời tiết',
'https://support.maxmind.com/knowledge-base/articles/maxmind-geolocation-accuracy|MaxMind · Giới hạn định vị IP']
};
$('links').innerHTML=Object.entries(bibliography).map(([group,items],i)=>'<details '+(i?'':'open')+'><summary>'+group+' ('+items.length+')</summary><div>'+items.map(item=>{
 const [repo,desc]=item.split('|'),web=repo.startsWith('https');
 return '<a target="_blank" rel="noopener" href="'+(web?repo:'https://github.com/'+repo)+'">'+(web?new URL(repo).hostname:repo)+' ↗<small>'+desc+'</small></a>';
}).join('')+'</div></details>').join('');
