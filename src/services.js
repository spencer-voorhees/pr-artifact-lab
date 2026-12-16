// Each row gives the first departure, the closing time (exclusive) and the headway.
export const services = {
  N1: {
    weekday: ['05:10', '22:40', 20],
    weekend: ['06:10', '22:40', 30],
    late: ['00:20', '23:55'],
  },
  G2: {
    weekday: ['05:15', '22:45', 30],
    weekend: ['06:15', '22:45', 30],
    late: ['00:05', '23:15'],
  },
  P3: {
    weekday: ['05:02', '22:45', 15],
    weekend: ['06:02', '22:45', 20],
    late: ['00:35', '23:25'],
  },
  W4: {
    weekday: ['05:23', '22:45', 30],
    weekend: ['06:23', '22:45', 40],
    late: ['00:50', '23:40'],
  },
  B5: { weekday: ['05:36', '22:45', 60], weekend: ['06:36', '22:45', 60], late: ['23:05'] },
  S6: {
    weekday: ['05:45', '22:45', 30],
    weekend: ['06:45', '22:45', 30],
    late: ['23:30'],
    fridayAndSaturday: ['00:12', '00:42'],
  },
};
