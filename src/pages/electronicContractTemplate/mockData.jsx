/**
 * Mock data for Electronic Contract Template Preview
 * Based on ElectronicContractFieldSeeder fields
 */

export const PERSONAL_MOCK_DATA = {
  'Tên đăng nhập': 'user123',
  'Họ và tên': 'Nguyễn Văn A',
  'Ngày sinh': '15/05/1990',
  'Giới tính': 'Nam',
  'Số điện thoại': '0912345678',
  Email: 'nguyenvana@example.com',
  'Loại giấy tờ': 'CCCD',
  'Số CCCD/Số hộ chiếu': '001234567890',
  'Ngày cấp': '10/01/2015',
  'Ngày hết hạn': '10/01/2035',
  'Địa chỉ': '123 Đường ABC, Phường XYZ, Quận 1, TP.HCM',
  'Tên ngân hàng': 'Ngân hàng TMCP Á Châu',
  'Số tài khoản ngân hàng': '1234567890',
  'Đơn vị thụ hưởng': 'NGUYEN VAN A'
}

export const BUSINESS_MOCK_DATA = {
  'Tên đăng nhập': 'company123',
  'Tên doanh nghiệp': 'Công ty TNHH ABC',
  'Ngành nghề kinh doanh': 'Thương mại điện tử',
  'Số đăng ký kinh doanh': '0123456789',
  'Ngày thành lập': '01/01/2020',
  'Nơi cấp': 'Sở Kế hoạch và Đầu tư TP.HCM',
  'Số điện thoại': '02812345678',
  Email: 'info@companyabc.com',
  'Địa chỉ': '456 Đường DEF, Phường UVW, Quận 2, TP.HCM',
  'Họ tên người đại diện': 'Trần Thị B',
  'Chức danh người đại diện': 'Giám đốc',
  'Số CCCD/Hộ chiếu người đại diện': '0987654321',
  'Ngày sinh người đại diện': '20/08/1985',
  'Giới tính người đại diện': 'Nữ',
  'Địa chỉ người đại diện': '789 Đường GHI, Phường RST, Quận 3, TP.HCM',
  'Tên ngân hàng': 'Ngân hàng TMCP Việt Nam Thịnh Vượng',
  'Số tài khoản ngân hàng': '0987654321',
  'Đơn vị thụ hưởng': 'CONG TY TNHH ABC'
}

/**
 * Replace placeholders in HTML content with mock data
 * @param {string} content - HTML content with {{fieldLabel}} placeholders
 * @param {string} customerType - 'PERSONAL' or 'BUSINESS'
 * @returns {string} - HTML content with replaced values
 */
export const replacePlaceholders = (content, customerType) => {
  if (!content) return ''

  const mockData = customerType === 'PERSONAL' ? PERSONAL_MOCK_DATA : BUSINESS_MOCK_DATA

  let replacedContent = content

  // Replace all {{fieldLabel}} with mock data values
  Object.keys(mockData).forEach(fieldLabel => {
    const placeholder = `{{${fieldLabel}}}`
    const value = mockData[fieldLabel]
    // Use global regex to replace all occurrences
    const regex = new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')
    replacedContent = replacedContent.replace(regex, value)
  })

  return replacedContent
}
