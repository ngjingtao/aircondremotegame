/* shared/playconfig.js — Play mode settings for every activity.
   Each activity gets one meaningful control and a target band. The shared
   playkit uses it to add a Play button and a small experiment overlay. */
window.ARG = window.ARG || {};

(function () {
  const L = (en, zh) => ({ en, zh });
  const C = (title, intro, label, min, max, step, value, goodMin, goodMax, tip, sticker, unit) => ({
    title, intro, label, min, max, step, value, goodMin, goodMax, tip, sticker, unit
  });

  ARG.playConfigs = {
    aircond: C(L('Thermostat lab','恒温实验'), L('Find a setting that keeps the room comfortable without wasting energy.','找一个既舒服又省电的温度。'), L('Set temperature','设定温度'), 16, 30, 1, 28, 22, 26, L('Comfortable and efficient.','舒服又省电。'), 'air-0', '°C'),
    food: C(L('Chew lab','咀嚼实验'), L('How well does the food break down?','食物磨得够细吗？'), L('Chewing','咀嚼'), 0, 100, 5, 50, 80, 100, L('Small particles digest better.','颗粒越小越好消化。'), 'food', '%'),
    train: C(L('Smooth stop','平稳停车'), L('Stop at the platform without jerking the passengers.','平稳地停在站台。'), L('Brake','刹车'), 0, 100, 5, 30, 60, 90, L('Smooth stop at the mark.','平稳停在标记处。'), 'train-0', '%'),
    breath: C(L('Breathing lab','呼吸实验'), L('Find a steady activity level.','找到一个平稳的活动强度。'), L('Activity','活动强度'), 0, 100, 5, 30, 40, 70, L('Steady breathing and oxygen.','呼吸和氧气都平稳。'), 'breath', '%'),
    aircare: C(L('Clean the coil','清洗盘管'), L('Remove the dirt from the filter and coil.','把滤网和盘管上的脏东西清掉。'), L('Dirt left','剩余脏污'), 0, 100, 5, 70, 0, 15, L('Clean coil, strong airflow.','盘管干净，风量足。'), 'aircare', '%'),
    toilet: C(L('Flush lab','冲水实验'), L('Use enough water for a clean flush.','用足够的水冲干净。'), L('Flush water','冲水量'), 0, 100, 5, 40, 60, 90, L('A clean, complete flush.','冲得干净又完整。'), 'toilet', '%'),
    indah: C(L('Bacteria health','细菌状态'), L('Keep the treatment bacteria healthy.','让处理污水的细菌保持健康。'), L('Oxygen','氧气'), 0, 10, 1, 3, 4, 7, L('Bacteria clean the water well.','细菌把水处理得很好。'), 'indah', 'mg/L'),
    hood: C(L('Smoke capture','吸油烟'), L('Clear the smoke without maximum noise.','把烟吸走，又不要太吵。'), L('Fan speed','风扇速度'), 0, 3, 1, 1, 2, 3, L('Smoke cleared, noise controlled.','烟吸走了，噪音也可控。'), 'hood', ''),
    laundry: C(L('Load size','衣物量'), L('Choose a load that washes well.','选一个洗得干净的衣服量。'), L('Load','衣物量'), 1, 10, 1, 3, 4, 7, L('Clothes move freely and clean.','衣服能自由翻动，洗得干净。'), 'laundry-wash', '/10'),
    tree: C(L('Watering','浇水'), L('Give the young tree the right amount of water.','给树苗合适的水。'), L('Water','水量'), 0, 100, 5, 30, 40, 70, L('Roots and leaves grow well.','根和叶都长得好。'), 'tree', '%'),
    sandwich: C(L('Pan heat','锅的温度'), L('Cook the egg without burning it.','把蛋煎熟但别烧焦。'), L('Heat','火力'), 1, 10, 1, 2, 4, 7, L('Cooked, not burnt.','熟了，没烧焦。'), 'sandwich', '/10'),
    waterhome: C(L('Valve','阀门'), L('Deliver water without wasting it.','送水又不浪费。'), L('Valve','阀门'), 0, 100, 5, 30, 40, 70, L('Steady supply, no waste.','供水稳定，不浪费。'), 'water', '%'),
    cycle: C(L('Sun heat','太阳热量'), L('Drive evaporation without drying everything out.','让水蒸发，又不要把一切晒干。'), L('Heat','热量'), 0, 100, 5, 20, 40, 70, L('A healthy water cycle.','水循环健康。'), 'cycle', '%'),
    weather: C(L('Pressure','气压'), L('Read the pressure and choose a forecast.','看气压，做预报。'), L('Pressure','气压'), 980, 1040, 1, 1025, 1005, 1015, L('Fair weather forecast.','预报晴朗。'), 'weather', ' hPa'),
    engine: C(L('Throttle','油门'), L('Set a steady engine speed.','把发动机转速调到平稳。'), L('Throttle','油门'), 0, 100, 5, 35, 40, 70, L('Smooth, efficient running.','运转平稳又高效。'), 'engine', '%'),
    electric: C(L('Circuit voltage','电路电压'), L('Give the bulb enough voltage without overloading it.','给灯泡足够电压，又不过载。'), L('Voltage','电压'), 0, 12, 1, 3, 6, 9, L('Bright bulb, safe current.','灯亮，电流安全。'), 'electric', ' V'),
    magnet: C(L('Magnet distance','磁铁距离'), L('Find the distance where the magnet still attracts.','找到磁铁还能吸住的距离。'), L('Distance','距离'), 1, 10, 1, 5, 1, 3, L('Strong attraction.','吸力很强。'), 'magnet', ' cm'),
    light: C(L('Lamp distance','灯的距离'), L('Make a clear shadow on the screen.','在屏幕上做出清楚的影子。'), L('Distance','距离'), 1, 10, 1, 8, 3, 6, L('A clear shadow.','影子很清楚。'), 'light', ' m'),
    sunbear: C(L('Forest cover','森林覆盖'), L('Keep enough forest for the sun bear.','给马来熊留下足够的森林。'), L('Forest','森林'), 0, 100, 5, 40, 60, 100, L('Food, shelter and safe movement.','食物、住所和安全的通道。'), 'sunbear', '%'),
    speaker: C(L('Frequency','频率'), L('Find a clear, comfortable tone.','找到清楚又舒服的音调。'), L('Frequency','频率'), 100, 1000, 10, 850, 300, 700, L('Clear, comfortable sound.','声音清楚、舒服。'), 'speaker', ' Hz'),
    computer: C(L('Memory','内存'), L('Give the computer enough working memory.','给电脑足够的内存。'), L('RAM','内存'), 1, 16, 1, 4, 8, 16, L('Everything runs smoothly.','运行流畅。'), 'computer', ' GB'),
    power: C(L('Grid demand','电网需求'), L('Balance demand and supply.','平衡用电和供电。'), L('Demand','需求'), 0, 100, 5, 85, 40, 70, L('Every house stays supplied.','每家都有电。'), 'power', '%'),
    safety: C(L('Safe distance','安全距离'), L('Keep a safe distance from the socket.','和插座保持安全距离。'), L('Distance','距离'), 0, 100, 5, 30, 70, 100, L('Safe distance.','安全距离。'), 'safety', '%'),
    motor: C(L('Motor voltage','电机电压'), L('Spin the fan without overheating the coil.','让风扇转起来，又不过热。'), L('Voltage','电压'), 3, 12, 1, 11, 6, 9, L('Strong spin, cool coil.','转得有力，线圈不烫。'), 'motor', ' V'),
    camera: C(L('Aperture','光圈'), L('Choose an aperture with a balanced exposure.','选一个曝光合适的光圈。'), L('Aperture','光圈'), 1.8, 16, 0.2, 11, 4, 8, L('Balanced light and depth.','光线和景深都合适。'), 'camera', ''),
    testpanel: C(L('No-load test','空载测试'), L('Keep the meter at zero with no load.','没有负载时让电表保持 0。'), L('Load','负载'), 0, 100, 5, 50, 0, 10, L('No load, no energy used.','没有负载，不耗电。'), 'testpanel', ' W'),
    kitlab: C(L('Build completeness','搭建完整度'), L('Place enough parts to run an experiment.','放上足够的零件做实验。'), L('Parts','零件'), 0, 10, 1, 3, 5, 10, L('The circuit is complete.','电路完整。'), 'kitlab', '/10'),
    baggage: C(L('Belt speed','传送带速度'), L('Move bags quickly but under control.','让行李快而可控。'), L('Belt speed','传送带速度'), 0, 100, 5, 30, 40, 70, L('Bags arrive in time.','行李准时到达。'), 'baggage', '%'),
    restaurant: C(L('Service pace','服务节奏'), L('Serve customers without rushing.','服务顾客，不慌不忙。'), L('Pace','节奏'), 0, 100, 5, 80, 40, 70, L('Smooth service.','服务顺畅。'), 'restaurant', '%'),
    ear: C(L('Volume','音量'), L('Choose a volume that protects your hearing.','选一个保护听力的音量。'), L('Volume','音量'), 0, 120, 5, 90, 40, 70, L('Safe listening volume.','安全的音量。'), 'ear', ' dB'),
    eye: C(L('Focus','对焦'), L('Focus the image clearly on the retina.','把图像清楚地聚焦到视网膜。'), L('Focus','对焦'), 0, 100, 5, 40, 45, 65, L('Sharp image.','图像清晰。'), 'eye', '%'),
    rainbow: C(L('Viewing angle','观察角度'), L('Find the angle where the rainbow appears.','找到彩虹出现的角度。'), L('Angle','角度'), 0, 90, 1, 20, 40, 44, L('A bright rainbow.','彩虹很亮。'), 'rainbow', '°'),
    biomes: C(L('Rainfall','降雨量'), L('Choose rainfall that supports a forest.','选出适合森林的降雨量。'), L('Rainfall','降雨量'), 0, 300, 10, 40, 100, 200, L('A healthy forest biome.','健康的森林生物群系。'), 'biomes', ' cm')
  };
})();
