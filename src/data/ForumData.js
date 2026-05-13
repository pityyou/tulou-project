// src/data/forumData.js
export const initialDiscussions = [
    {
        id: 1,
        category: '旅行日志',
        title: '南靖土楼一日游，真的被建筑美到了',
        content: '站在怀远楼里抬头看天，圆形的屋檐围出了一个完美的天空...',
        author: '小林同学',
        time: '2026-04-20',
        likes: 32,
        image: '/pic/CulturalCreative/1a/1.jpg',
        comments: [{user: '阿强', text: '照片拍得真好！', time: '2026-04-20 14:30'}]
    },
    {
        id: 2,
        category: '文创晒单', // 统一改为 category
        title: '刚收到的方楼冰箱贴，质感无敌',
        content: '珐琅彩工艺真的很精致，实物比图片更有分量...',
        author: '土楼发烧友',
        time: '2026-04-22',
        likes: 15,
        comments: []
    }
];