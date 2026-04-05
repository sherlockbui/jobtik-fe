import CountUp from 'react-countup'

const CountUpCustom = props => {
  return <CountUp {...props} separator="," duration={1} end={props.value} />
}
export default CountUpCustom
