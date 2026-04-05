import { Empty, List, Skeleton, Typography } from 'antd'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

const { Text } = Typography

export const NotificationList = ({ notifications, isLoading, onItemClick }) => {
  if (isLoading) {
    return (
      <div className="p-4">
        <Skeleton active paragraph={{ rows: 3 }} title={{ width: '80%' }} />
        <Skeleton active paragraph={{ rows: 3 }} title={{ width: '80%' }} style={{ marginTop: 16 }} />
        <Skeleton active paragraph={{ rows: 3 }} title={{ width: '80%' }} style={{ marginTop: 16 }} />
      </div>
    )
  }

  if (!notifications || notifications.length === 0) {
    return (
      <div className="p-4">
        <Empty description="Không có thông báo" />
      </div>
    )
  }

  return (
    <List
      dataSource={notifications}
      style={{ width: 360, maxHeight: 420, overflowY: 'auto' }}
      renderItem={item => (
        <List.Item className="cursor-pointer bg-white pl-2 pr-3" onClick={() => onItemClick?.(item)}>
          <List.Item.Meta
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <Text strong={!item.isRead} style={{ flex: 1 }}>
                  {item.title || item.subject}
                </Text>
                {!item.isRead && (
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: '#1890ff',
                      marginLeft: 8
                    }}
                  />
                )}
              </div>
            }
            description={
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {item.snippet || item.content}
                </Text>
                <div style={{ marginTop: 4 }}>
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    {dayjs(item.created_at).fromNow()}
                  </Text>
                </div>
              </div>
            }
          />
        </List.Item>
      )}
    />
  )
}
